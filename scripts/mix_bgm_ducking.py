#!/usr/bin/env python3
"""Mix narration + ducked BGM + optional micro SFX onto a raw Remotion render.

Default loudness target: integrated -16 LUFS, true peak <= -1 dBTP.
BGM is faded in/out and sidechain-ducked against the voice with FFmpeg
sidechaincompress.

This script is original glue around FFmpeg filters. The ducking workflow
is inspired by kajisho5/ffmpeg-skill, but this file does not copy that
repository. FFmpeg itself is a separate project (LGPL/GPL).

Do not commit API keys or third-party audio into the repository; pass
local paths at runtime.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
TEMPLATE = REPO / "template"
DEFAULT_OVERLAP = 14
MUSIC_VOL_DB = -17.5
SFX_WHOOSH_DB = -24.0
SFX_POP_DB = -23.5
SFX_TICK_DB = -26.0


def run(cmd: list[str], **kw) -> subprocess.CompletedProcess:
    preview = " ".join(str(c) for c in cmd)
    print("+", preview[:400], flush=True)
    return subprocess.run(cmd, check=True, **kw)


def ffprobe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=nw=1:nk=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def measure_ebur128(path: Path) -> dict:
    proc = subprocess.run(
        ["ffmpeg", "-i", str(path), "-af", "ebur128=peak=true:framelog=verbose", "-f", "null", "-"],
        check=True,
        capture_output=True,
        text=True,
    )
    log = proc.stderr
    summary = log[log.rfind("Summary:") :] if "Summary:" in log else log

    def grab(pat: str, default=None):
        m = re.search(pat, summary)
        return float(m.group(1)) if m else default

    return {
        "I": grab(r"I:\s+(-?[\d.]+) LUFS"),
        "LRA": grab(r"LRA:\s+([\d.]+) LU"),
        "TP": grab(r"True peak:\s+Peak:\s+(-?[\d.]+) dBTP") or grab(r"Peak:\s+(-?[\d.]+) dBFS"),
        "raw": summary[-1500:],
    }


def measure_loudnorm(path: Path) -> dict:
    proc = subprocess.run(
        [
            "ffmpeg", "-i", str(path),
            "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json",
            "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    text = proc.stderr
    start = text.rfind("{")
    end = text.rfind("}")
    return json.loads(text[start : end + 1])


def window_starts(timings: dict, overlap: int) -> list[int]:
    fps = int(timings["fps"])
    starts = []
    for i, beat in enumerate(timings["beats"]):
        if i == 0:
            starts.append(0)
        else:
            starts.append(max(0, round(beat["start"] * fps) - overlap))
    return starts


def synthesize_sfx(sfx_dir: Path) -> None:
    """Create original, tiny lavfi one-shots. These are not third-party samples."""
    sfx_dir.mkdir(parents=True, exist_ok=True)
    specs = {
        "tick": "sine=f=1860:d=0.045,afade=t=out:st=0.02:d=0.025,volume=-6dB",
        "pop": "sine=f=420:d=0.07,afade=t=out:st=0.03:d=0.04,volume=-4dB",
        "whoosh": "anoisesrc=d=0.22:c=pink:r=48000,highpass=f=800,afade=t=in:st=0:d=0.04,afade=t=out:st=0.12:d=0.10,volume=-8dB",
    }
    for name, filt in specs.items():
        dest = sfx_dir / f"{name}.wav"
        run(
            ["ffmpeg", "-y", "-f", "lavfi", "-i", filt, "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", str(dest)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        print(f"synthesized {dest.name}")


def build_sfx_events(timings: dict, overlap: int) -> list[tuple[str, float, float]]:
    fps = int(timings["fps"])
    w = window_starts(timings, overlap)
    ev: list[tuple[str, float, float]] = []
    # Light ticks on the opening beat, then a whoosh at each crossfade.
    for fr in (28, 35, 42):
        ev.append(("tick", fr / fps, SFX_TICK_DB))
    ev.append(("pop", 48 / fps, SFX_POP_DB))
    for start in w[1:]:
        ev.append(("whoosh", start / fps + 0.04, SFX_WHOOSH_DB))
        ev.append(("pop", (start + 10) / fps, SFX_POP_DB))
    ev.sort(key=lambda x: x[1])
    return ev


def build_sfx_bed(sfx_dir: Path, work: Path, timings: dict, overlap: int, duration: float) -> Path | None:
    missing = [name for name in ("tick", "pop", "whoosh") if not (sfx_dir / f"{name}.wav").exists()]
    if missing:
        print(f"SFX skipped (missing {missing}). Pass --sfx to synthesize original lavfi one-shots.", file=sys.stderr)
        return None
    ev = build_sfx_events(timings, overlap)
    out = work / "sfx_bed.wav"
    inputs: list[str] = []
    filters: list[str] = []
    for i, (name, t, db) in enumerate(ev):
        inputs += ["-i", str(sfx_dir / f"{name}.wav")]
        delay_ms = max(0, int(round(t * 1000)))
        filters.append(
            f"[{i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
            f"volume={db}dB,adelay={delay_ms}|{delay_ms},apad,atrim=0:{duration:.6f},"
            f"asetpts=PTS-STARTPTS[s{i}]"
        )
    mix_ins = "".join(f"[s{i}]" for i in range(len(ev)))
    filters.append(
        f"{mix_ins}amix=inputs={len(ev)}:duration=longest:dropout_transition=0:normalize=0,"
        f"apad,atrim=0:{duration:.6f},asetpts=PTS-STARTPTS[sfx]"
    )
    run(
        ["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(filters), "-map", "[sfx]", "-c:a", "pcm_s24le", str(out)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    print(f"sfx events: {len(ev)} -> {out.name}")
    return out


def main() -> None:
    parser = argparse.ArgumentParser(description="Duck BGM under narration and remux onto a raw Remotion render.")
    parser.add_argument("--raw", type=Path, default=TEMPLATE / "out" / "raw.mp4")
    parser.add_argument("--out", type=Path, default=TEMPLATE / "out" / "final.mp4")
    parser.add_argument("--narration", type=Path, default=TEMPLATE / "public" / "narration.mp3")
    parser.add_argument("--bgm", type=Path, default=TEMPLATE / "public" / "bgm.mp3")
    parser.add_argument("--timings", type=Path, default=TEMPLATE / "src" / "data" / "timings.json")
    parser.add_argument("--sfx-dir", type=Path, default=TEMPLATE / "public" / "sfx")
    parser.add_argument("--work", type=Path, default=TEMPLATE / "mix_work")
    parser.add_argument("--overlap", type=int, default=DEFAULT_OVERLAP)
    parser.add_argument("--sfx", action="store_true", help="Synthesize original lavfi SFX if missing, then mix them in.")
    parser.add_argument("--no-sfx", action="store_true")
    args = parser.parse_args()

    for required in (args.raw, args.narration, args.bgm, args.timings):
        if not required.exists():
            raise SystemExit(f"missing required file: {required}")

    timings = json.loads(args.timings.read_text(encoding="utf-8"))
    args.work.mkdir(parents=True, exist_ok=True)
    args.out.parent.mkdir(parents=True, exist_ok=True)

    duration = ffprobe_duration(args.raw)
    print(f"video duration={duration:.6f}s  frames={timings.get('durationInFrames')}")

    if args.sfx and not args.no_sfx:
        synthesize_sfx(args.sfx_dir)

    sfx_bed = None if args.no_sfx else build_sfx_bed(args.sfx_dir, args.work, timings, args.overlap, duration)
    meas = measure_loudnorm(args.narration)
    safe_meas = {k: meas[k] for k in meas if k.startswith("input_") or k.startswith("target_") or k == "normalization_type"}
    print("narration loudnorm measure:", json.dumps(safe_meas, indent=2))

    mixed = args.work / "mix.wav"
    fade_out_start = max(0.0, duration - 2.5)
    voice = (
        f"[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
        f"loudnorm=I=-16:TP=-1.5:LRA=11:"
        f"measured_I={meas['input_i']}:measured_LRA={meas['input_lra']}:"
        f"measured_TP={meas['input_tp']}:measured_thresh={meas['input_thresh']}:"
        f"offset={meas['target_offset']}:linear=true,"
        f"apad,atrim=0:{duration:.6f},asetpts=PTS-STARTPTS[voice];"
        f"[voice]asplit=2[voiceA][sc];"
        f"[1:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
        f"volume={MUSIC_VOL_DB}dB,atrim=0:{duration:.6f},"
        f"afade=t=in:st=0:d=0.5,afade=t=out:st={fade_out_start:.6f}:d=2.5,"
        f"asetpts=PTS-STARTPTS[music];"
        f"[music][sc]sidechaincompress=threshold=0.05:ratio=4.0:attack=20:release=400:makeup=1[ducked];"
    )
    if sfx_bed is not None:
        graph = (
            voice
            + "[2:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,"
            + f"apad,atrim=0:{duration:.6f},asetpts=PTS-STARTPTS[sfx];"
            + "[voiceA][ducked][sfx]amix=inputs=3:duration=longest:dropout_transition=0:normalize=0,"
            + "alimiter=limit=0.891251:level=disabled,"
            + f"apad,atrim=0:{duration:.6f},asetpts=PTS-STARTPTS[a]"
        )
        inputs = ["-i", str(args.narration), "-i", str(args.bgm), "-i", str(sfx_bed)]
    else:
        graph = (
            voice
            + "[voiceA][ducked]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0,"
            + "alimiter=limit=0.891251:level=disabled,"
            + f"apad,atrim=0:{duration:.6f},asetpts=PTS-STARTPTS[a]"
        )
        inputs = ["-i", str(args.narration), "-i", str(args.bgm)]

    run(["ffmpeg", "-y", *inputs, "-filter_complex", graph, "-map", "[a]", "-c:a", "pcm_s24le", str(mixed)])
    stats = measure_ebur128(mixed)
    print("MIX ebur128:\n", stats["raw"])
    if stats["I"] is not None and abs(stats["I"] + 16) > 1.5:
        print(f"warning: integrated loudness {stats['I']} LUFS is outside -16 ± 1.5", file=sys.stderr)
    if stats["TP"] is not None and stats["TP"] >= 0:
        print(f"warning: true peak {stats['TP']} dBTP is not below 0", file=sys.stderr)

    run(
        [
            "ffmpeg", "-y",
            "-i", str(args.raw),
            "-i", str(mixed),
            "-map", "0:v:0",
            "-map", "1:a:0",
            "-c:v", "copy",
            "-c:a", "aac",
            "-b:a", "192k",
            "-ar", "48000",
            "-ac", "2",
            "-movflags", "+faststart",
            "-shortest",
            str(args.out),
        ]
    )
    print(f"wrote {args.out}")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        sys.exit(130)
