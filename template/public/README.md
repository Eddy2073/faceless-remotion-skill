# Runtime assets (not committed)

Put generated and user-provided files here. They are gitignored on purpose.

| File | How to produce it | Commit? |
| --- | --- | --- |
| `capture.png` | `node scripts/capture_web.mjs --url <public-url> --out template/public/capture.png` | No (third-party page) |
| `narration.mp3` + `src/data/timings.json` | `MINIMAX_API_KEY` + `python3 scripts/gen_minimax_tts.py` | Audio: no. Timings JSON without secrets: optional |
| `bgm.mp3` | Download a track you are licensed to use (example: Mixkit) | No |
| `fonts/NotoSansSC-*.otf` `fonts/NotoSerifSC-*.otf` | Install official Noto CJK (SIL OFL 1.1), then subset or copy Regular/Bold | No (download from upstream) |
| `sfx/*.wav` | Optional. The mix script can synthesize light tick/pop/whoosh with FFmpeg lavfi | No |

Do not place third-party MP3/WAV/MP4 files, official font binaries, or API keys in git.
