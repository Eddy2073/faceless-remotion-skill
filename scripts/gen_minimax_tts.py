#!/usr/bin/env python3
"""Synthesize narration with MiniMax speech-2.8-hd and write word-level timings.

Reads a script JSON (see template/examples/sample-script.json).
Reads MINIMAX_API_KEY from the environment only.
Never prints the API key, Authorization header, or .env contents.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import ssl
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
DEFAULT_SCRIPT = REPO / "template" / "examples" / "sample-script.json"
DEFAULT_AUDIO = REPO / "template" / "public" / "narration.mp3"
DEFAULT_TIMINGS = REPO / "template" / "src" / "data" / "timings.json"

DEFAULT_MODELS = ["speech-2.8-hd", "speech-02-hd"]
DEFAULT_VOICES = [
    "Chinese (Mandarin)_Sincere_Adult",
    "Chinese (Mandarin)_Southern_Young_Man",
    "male-qn-qingse",
    "male-qn-jingying",
]
AUTH_FAIL_HTTP = {401, 403}
AUTH_FAIL_CODES = {1004, 1008, 2019, 2045, 2049}
VOICE_FAIL_CODES = {2013, 1033}
MODEL_FAIL_HINTS = ("model", "not support", "unsupported", "invalid model")


def redact(text: str) -> str:
    key = os.environ.get("MINIMAX_API_KEY") or ""
    if key:
        text = text.replace(key, "[REDACTED]")
        if len(key) > 8:
            text = text.replace(key[:8], "[REDACTED]")
    return text


def log(msg: str) -> None:
    print(redact(str(msg)), flush=True)


def require_key() -> str:
    key = os.environ.get("MINIMAX_API_KEY")
    if not key or key.strip() in {"", "your_api_key_here"}:
        raise SystemExit("MINIMAX_API_KEY is not set in the environment")
    return key


def endpoints_from_env() -> list[str]:
    base = (os.environ.get("MINIMAX_API_BASE") or "https://api.minimaxi.com").rstrip("/")
    primary = f"{base}/v1/t2a_v2"
    found = [primary]
    alt = "https://api.minimax.io/v1/t2a_v2"
    other = "https://api.minimaxi.com/v1/t2a_v2"
    if "minimaxi.com" in base:
        found.append(alt)
    elif "minimax.io" in base:
        found.append(other)
    # de-dupe, keep order
    seen: set[str] = set()
    out: list[str] = []
    for item in found:
        if item not in seen:
            seen.add(item)
            out.append(item)
    return out


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def post_json(url: str, payload: dict, timeout: int = 90) -> tuple[int, dict | None, str]:
    key = require_key()
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {key}",
            "Accept": "application/json",
        },
    )
    ctx = ssl.create_default_context()
    try:
        with urllib.request.urlopen(req, timeout=timeout, context=ctx) as resp:
            raw = resp.read()
            http_status = resp.status
    except urllib.error.HTTPError as exc:
        raw = exc.read() if exc.fp else b""
        http_status = exc.code
    except Exception as exc:
        return 0, None, redact(f"network-error: {type(exc).__name__}")

    text = raw.decode("utf-8", errors="replace")
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        snippet = redact(text[:200].replace("\n", " "))
        return http_status, None, f"non-json response: {snippet}"
    return http_status, data, ""


def download_bytes(url: str, dest: Path, timeout: int = 60) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        dest.write_bytes(resp.read())


def classify_failure(http_status: int, data: dict | None, err: str) -> str:
    if err.startswith("network-error"):
        return "network"
    if http_status in AUTH_FAIL_HTTP:
        return "auth"
    if not data:
        return "other"
    base = data.get("base_resp") or {}
    code = base.get("status_code")
    msg = str(base.get("status_msg") or "").lower()
    if code in AUTH_FAIL_CODES or "auth" in msg or "token" in msg or "api key" in msg or "permission" in msg:
        return "auth"
    if code in VOICE_FAIL_CODES or "voice" in msg:
        return "voice"
    if code not in (0, None) and any(h in msg for h in MODEL_FAIL_HINTS):
        return "model"
    if code not in (0, None, 0.0):
        return "other"
    if not ((data.get("data") or {}).get("audio")):
        return "other"
    return "ok"


def summarize_resp(data: dict | None) -> str:
    if not data:
        return "no-json"
    base = data.get("base_resp") or {}
    extra = data.get("extra_info") or {}
    safe_extra = {
        k: extra[k]
        for k in extra
        if k in {
            "audio_length", "audio_sample_rate", "audio_size", "bitrate",
            "word_count", "usage_characters", "audio_format", "audio_channel",
        }
    }
    has_audio = bool((data.get("data") or {}).get("audio"))
    has_sub = bool((data.get("data") or {}).get("subtitle_file"))
    return (
        f"base_resp={{code={base.get('status_code')}, msg={redact(str(base.get('status_msg')))}}} "
        f"has_audio={has_audio} has_subtitle_file={has_sub} extra={safe_extra}"
    )


def synthesise_one(text: str, models: list[str], voices: list[str], speed: float, pitch: int) -> tuple[bytes, dict, dict]:
    last_err = "no attempt"
    for endpoint in endpoints_from_env():
        for model in models:
            for voice in voices:
                payload = {
                    "model": model,
                    "text": text,
                    "stream": False,
                    "voice_setting": {
                        "voice_id": voice,
                        "speed": speed,
                        "vol": 1,
                        "pitch": pitch,
                    },
                    "audio_setting": {
                        "sample_rate": 32000,
                        "bitrate": 128000,
                        "format": "mp3",
                        "channel": 1,
                    },
                    "subtitle_enable": True,
                    "subtitle_type": "word",
                }
                host = endpoint.split("/")[2]
                log(f"  request host={host} model={model} voice={voice}")
                http_status, data, err = post_json(endpoint, payload)
                kind = classify_failure(http_status, data, err)
                log(f"  http={http_status} kind={kind} {summarize_resp(data) if data else err}")
                if kind == "ok" and data:
                    hex_audio = (data.get("data") or {}).get("audio") or ""
                    try:
                        audio = bytes.fromhex(hex_audio)
                    except ValueError:
                        last_err = "audio hex decode failed"
                        continue
                    meta = {
                        "host": host,
                        "model": model,
                        "voice_id": voice,
                        "speed": speed,
                        "has_subtitle_file": bool((data.get("data") or {}).get("subtitle_file")),
                    }
                    return audio, (data.get("extra_info") or {}), {**meta, "subtitle_file": (data.get("data") or {}).get("subtitle_file")}
                if kind == "auth":
                    last_err = f"auth failure on {host}"
                    break
                if kind == "model":
                    last_err = f"model {model} rejected on {host}"
                    break
                last_err = err or kind
            else:
                continue
            if "auth failure" in last_err:
                break
            continue
        else:
            continue
        continue
    raise SystemExit(redact(f"MiniMax TTS failed: {last_err}"))


def flatten_subtitle_words(subtitle_obj) -> list[dict]:
    words: list[dict] = []
    if subtitle_obj is None:
        return words
    items = subtitle_obj
    if isinstance(subtitle_obj, dict):
        for key in ("subtitles", "subtitle", "data", "sentences"):
            if key in subtitle_obj and isinstance(subtitle_obj[key], list):
                items = subtitle_obj[key]
                break
        else:
            items = [subtitle_obj]
    if not isinstance(items, list):
        items = [items]
    for item in items:
        if not isinstance(item, dict):
            continue
        tw = item.get("timestamped_words") or item.get("words") or item.get("word_list")
        if tw:
            for w in tw:
                if not isinstance(w, dict):
                    continue
                words.append({
                    "word": str(w.get("word") or w.get("text") or ""),
                    "time_begin": float(w.get("time_begin") if w.get("time_begin") is not None else w.get("start") or 0),
                    "time_end": float(w.get("time_end") if w.get("time_end") is not None else w.get("end") or 0),
                })
        elif item.get("text") and (item.get("time_begin") is not None or item.get("time_end") is not None):
            words.append({
                "word": str(item.get("text") or ""),
                "time_begin": float(item.get("time_begin") or 0),
                "time_end": float(item.get("time_end") or 0),
            })
    return words


def load_subtitle_words(url: str | None, dest: Path) -> list[dict]:
    if not url:
        return []
    try:
        download_bytes(url, dest)
        obj = json.loads(dest.read_text(encoding="utf-8"))
        words = flatten_subtitle_words(obj)
        log(f"  subtitle file saved, words={len(words)}")
        return words
    except Exception as exc:
        log(f"  subtitle download/parse skipped: {type(exc).__name__}")
        return []


def compact(s: str) -> str:
    return re.sub(r"\s+", "", s)


def token_weight(tok: str) -> float:
    # Latin tokens are usually shorter spoken units than long CJK phrases.
    latin = len(re.findall(r"[A-Za-z0-9]+", tok))
    cjk = len(re.findall(r"[\u4e00-\u9fff]", tok))
    return max(1.0, latin * 1.2 + cjk * 0.85)


def proportional_tokens(tokens: list[tuple[int, str]], duration: float) -> list[dict]:
    if not tokens:
        return []
    weights = [token_weight(t[1]) for t in tokens]
    total = sum(weights) or 1.0
    pauses = []
    for i, (cid, _tok) in enumerate(tokens):
        extra = 0.12 if i < len(tokens) - 1 and tokens[i + 1][0] != cid else 0.0
        pauses.append(extra)
    speak = max(0.05, duration - sum(pauses))
    t = 0.0
    out = []
    for (cid, tok), w, pause in zip(tokens, weights, pauses):
        dur = speak * (w / total)
        out.append({"clause": cid, "text": tok, "start": t, "end": t + dur})
        t += dur + pause
    if out:
        out[-1]["end"] = duration
    return out


def map_tokens_to_words(tokens: list[tuple[int, str]], mm_words: list[dict], duration: float) -> list[dict]:
    if not mm_words:
        return proportional_tokens(tokens, duration)

    scale = 0.001 if max(w["time_end"] for w in mm_words) > 50 else 1.0
    cleaned = []
    for w in mm_words:
        text = w["word"].strip()
        if not text:
            continue
        cleaned.append({
            "word": text,
            "start": w["time_begin"] * scale,
            "end": w["time_end"] * scale,
        })
    if not cleaned:
        return proportional_tokens(tokens, duration)

    skip = {"，", "。", "？", "、", "！", ",", ".", "?", "!", "<", ">", "#"}
    cursor = 0
    mapped: list[dict] = []
    for clause, tok in tokens:
        want = compact(tok)
        if not want:
            continue
        while cursor < len(cleaned) and (
            compact(cleaned[cursor]["word"]) in skip or cleaned[cursor]["word"].startswith("<#")
        ):
            cursor += 1
        start_i = cursor
        acc = ""
        found = False
        while cursor < len(cleaned):
            acc += compact(cleaned[cursor]["word"])
            cursor += 1
            if acc == want or want in acc or acc in want and len(acc) >= max(1, len(want) - 1):
                found = True
                break
            if len(acc) > len(want) + 4:
                break
        if not found:
            log(f"  token mapping miss at '{tok}', fallback proportional")
            return proportional_tokens(tokens, duration)
        mapped.append({
            "clause": clause,
            "text": tok,
            "start": cleaned[start_i]["start"],
            "end": cleaned[cursor - 1]["end"],
        })
    if mapped:
        mapped[0]["start"] = min(mapped[0]["start"], 0.0)
        mapped[-1]["end"] = max(mapped[-1]["end"], duration)
    return mapped


def beat_tokens(beat: dict) -> list[tuple[int, str]]:
    tokens = beat.get("tokens") or []
    out: list[tuple[int, str]] = []
    for i, item in enumerate(tokens, start=1):
        if isinstance(item, str):
            out.append((1, item))
        elif isinstance(item, dict):
            out.append((int(item.get("clause") or 1), str(item.get("text") or item.get("word") or "")))
        else:
            raise SystemExit(f"invalid token at index {i}")
    return [(c, t) for c, t in out if t]


def concat_mp3(parts: list[Path], dest: Path) -> None:
    if len(parts) == 1:
        dest.write_bytes(parts[0].read_bytes())
        return
    # Re-encode via concat demuxer to a single CBR mp3.
    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False) as fh:
        for p in parts:
            fh.write(f"file '{p}'\n")
        lst = Path(fh.name)
    try:
        subprocess.check_call(
            [
                "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst),
                "-c:a", "libmp3lame", "-b:a", "128k", "-ar", "32000", "-ac", "1",
                str(dest),
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    finally:
        lst.unlink(missing_ok=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate MiniMax narration and word-level timings from a script JSON.")
    parser.add_argument("--script", type=Path, default=DEFAULT_SCRIPT)
    parser.add_argument("--out-audio", type=Path, default=DEFAULT_AUDIO)
    parser.add_argument("--out-timings", type=Path, default=DEFAULT_TIMINGS)
    parser.add_argument("--work", type=Path, default=None)
    args = parser.parse_args()

    require_key()
    script = json.loads(args.script.read_text(encoding="utf-8"))
    beats = script.get("beats") or []
    if not beats:
        raise SystemExit("script JSON has no beats")

    fps = int(script.get("fps") or 30)
    lead = float(script.get("leadInSeconds") or 0.32)
    gap = float(script.get("gapSeconds") or 0.16)
    tail = float(script.get("tailOutSeconds") or 2.4)
    voice_conf = script.get("voice") or {}
    models = [voice_conf["model"]] + [m for m in DEFAULT_MODELS if m != voice_conf.get("model")] if voice_conf.get("model") else list(DEFAULT_MODELS)
    voices = [voice_conf["voiceId"]] + [v for v in DEFAULT_VOICES if v != voice_conf.get("voiceId")] if voice_conf.get("voiceId") else list(DEFAULT_VOICES)
    speed = float(voice_conf.get("speed") or 1.04)
    pitch = int(voice_conf.get("pitch") or 0)

    work = args.work or (args.out_audio.parent / "tts_work")
    work.mkdir(parents=True, exist_ok=True)
    args.out_audio.parent.mkdir(parents=True, exist_ok=True)
    args.out_timings.parent.mkdir(parents=True, exist_ok=True)

    parts: list[Path] = []
    timeline_beats = []
    timeline_words = []
    cursor = 0.0
    used_meta = None

    for i, beat in enumerate(beats, start=1):
        text = str(beat.get("narration") or "").strip()
        if not text:
            raise SystemExit(f"beat {i} is missing narration")
        log(f"beat {i}/{len(beats)} chars={len(re.sub(r'<#[^>]+#>', '', text))}")
        audio, extra, meta = synthesise_one(text, models, voices, speed, pitch)
        used_meta = meta
        part = work / f"beat_{i:02d}.mp3"
        part.write_bytes(audio)
        duration = probe_duration(part)
        log(f"  duration={duration:.3f}s extra_audio_length={extra.get('audio_length')}")
        sub_words = load_subtitle_words(meta.get("subtitle_file"), work / f"beat_{i:02d}_sub.json")
        local = map_tokens_to_words(beat_tokens(beat), sub_words, duration)
        start = cursor
        timeline_beats.append({
            "index": i,
            "type": beat.get("type"),
            "label": beat.get("label") or f"Beat {i}",
            "start": round(start, 3),
            "end": round(start + duration, 3),
            "duration": round(duration, 3),
        })
        for w in local:
            timeline_words.append({
                "text": w["text"],
                "start": round(start + w["start"], 3),
                "end": round(start + w["end"], 3),
                "beat": i,
                "clause": w["clause"],
            })
        parts.append(part)
        cursor = start + duration + gap

    total = cursor - gap + tail
    concat_mp3(parts, args.out_audio)
    # Pad / trim the concatenated file to include lead-in silence and tail-out.
    padded = work / "narration_padded.mp3"
    subprocess.check_call(
        [
            "ffmpeg", "-y",
            "-f", "lavfi", "-t", f"{lead:.3f}", "-i", "anullsrc=r=32000:cl=mono",
            "-i", str(args.out_audio),
            "-f", "lavfi", "-t", f"{tail:.3f}", "-i", "anullsrc=r=32000:cl=mono",
            "-filter_complex", "[0:a][1:a][2:a]concat=n=3:v=0:a=1[a]",
            "-map", "[a]", "-c:a", "libmp3lame", "-b:a", "128k", "-ar", "32000", "-ac", "1",
            str(padded),
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    args.out_audio.write_bytes(padded.read_bytes())
    actual = probe_duration(args.out_audio)
    duration_in_frames = int(round(actual * fps))

    for beat in timeline_beats:
        beat["start"] = round(beat["start"] + lead, 3)
        beat["end"] = round(beat["end"] + lead, 3)
    for word in timeline_words:
        word["start"] = round(word["start"] + lead, 3)
        word["end"] = round(word["end"] + lead, 3)

    timings = {
        "fps": fps,
        "durationInFrames": duration_in_frames,
        "durationSeconds": round(actual, 3),
        "source": "minimax-t2a_v2",
        "model": (used_meta or {}).get("model"),
        "voice_id": (used_meta or {}).get("voice_id"),
        "speed": speed,
        "beats": timeline_beats,
        "words": timeline_words,
    }
    args.out_timings.write_text(json.dumps(timings, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    log(f"wrote {args.out_audio} ({actual:.3f}s, {duration_in_frames} frames)")
    log(f"wrote {args.out_timings} ({len(timeline_beats)} beats, {len(timeline_words)} words)")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        sys.exit(130)
