# Faceless Remotion Video Skill

**这是一套「无出镜 9:16 竖屏 Remotion 视频工作流整合与模板适配」，不是原创底层渲染引擎。**

中文为主的开箱工作流：杂志纸感信息卡模板 + 真实网页截图高亮 + 词级字幕胶囊 + MiniMax 配音 + 无版权 BGM 人声闪避混音。可交给 Grok Bot、Claude Code 或 Codex 直接按 `SKILL.md` 跑。

> **English.** This repository is a *workflow integration and original vertical-video template*, not a new rendering engine. Playback and rendering are done by [Remotion](https://www.remotion.dev) under the **Remotion License** (a company-size-based license, *not* MIT). Official Remotion agent skills must be installed from [`remotion-dev/skills`](https://github.com/remotion-dev/skills) with the upstream command — this repo does not vendor them. Our MIT license covers only the original templates, scripts, and docs in this repository. Bring your own MiniMax TTS API key; do not commit secrets. Download stock music yourself (the sample suggestion is Mixkit’s “Digital Clouds” by Alejandro Magaña) and keep the attribution record. See [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).

---

## 这是什么，不是什么

这是一套可以丢给 **Grok Bot、Claude Code 或 Codex** 直接跑的 **Skill + 开箱模板**，用来制作科技资讯、AI 工具解读、观点口播等**不出镜**竖屏短视频。

它**不是**：

- 对 Remotion 的二次封装发行版，也不是「我们自己写的渲染引擎」；
- 对 `remotion-dev/skills` 或 `kajisho5/ffmpeg-skill` 的搬运或再授权；
- 免费商用字体包或免版权音乐包（字体与 BGM 都请你从上游自行获取）。

如果你在视频评论区放本仓库链接，请使用文末的**诚实分享话术**，不要把别人的项目说成自己的。

## Credits & Upstream Projects / 上游项目与致谢

完整条款见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。下表是必须一眼看清的出处。

| 上游 | 作者 / 组织 | 官方地址 | 在本工作流中的用途 | 许可证 / 条款 | 本仓库是否收录其源码或文件 |
| --- | --- | --- | --- | --- | --- |
| **Remotion** | remotion-dev | [GitHub](https://github.com/remotion-dev/remotion) · [官网](https://www.remotion.dev) · [License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) · [许可说明](https://www.remotion.dev/docs/license) | 程序化渲染 1080×1920 视频 | **Remotion License**（按公司规模分级：个人与 ≤3 人营利组织、非营利及评估场景可走 Free License，含商业用途；更大的团队通常需 Company License。**不是 MIT。** 5.0 条款将有调整，升级前请重读官方文本） | 否，仅 npm 依赖 |
| **Remotion Agent Skills** | remotion-dev | [github.com/remotion-dev/skills](https://github.com/remotion-dev/skills) | 官方最佳实践，给 Agent 安装 | 截至 2026-12-03 核查，GitHub 上**未见 SPDX 开源许可证**；请从官方命令安装，勿再分发其文件 | **否，禁止拷贝进来** |
| **ffmpeg-skill** | kajisho5 | [github.com/kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill) | 本地 FFmpeg 封装与人声闪避的思路参考 | 请查阅上游仓库当时公示的许可证 | **否，未搬运源码** |
| React | Meta | https://github.com/facebook/react | UI 运行时 | MIT | 否 |
| Playwright | Microsoft | https://github.com/microsoft/playwright | 公开页面截图 | Apache-2.0 | 否 |
| FFmpeg | FFmpeg 项目 | https://ffmpeg.org | 响度规范、BGM 人声闪避、封装 | LGPL 2.1+（或你本机构建对应的 GPL） | 否 |
| Noto CJK 字体 | notofonts | https://github.com/notofonts/noto-cjk | 中文无衬线 / 衬线字体 | SIL Open Font License 1.1 | **否**（请本地安装后放入 `template/public/fonts/`） |
| Mixkit《Digital Clouds》 | Alejandro Magaña (A. M.) / Mixkit (Envato) | [曲目列表](https://mixkit.co/free-stock-music/electronic/) · [许可证](https://mixkit.co/license/modal/musicFree/) | 示例 BGM | Mixkit Stock Music Free License（网页与社交媒体视频可用；不可用于 CD/DVD、游戏、电视广播；不可声称为自己的作品） | **否，不附带 MP3** |
| MiniMax TTS | MiniMax | [国内](https://platform.minimaxi.com/) · [国际](https://www.minimax.io/) | 拟真中文配音与词级时间戳 | 专有商业 API，需自备 Key 并遵守其服务条款 | 否（只提供胶水脚本） |

本仓库自己的部分（MIT，见 `LICENSE`）：`template/src/` 下的杂志纸感 9:16 模板、字幕胶囊、章节条、高亮框与节奏参数，以及 `scripts/` 里的截图、配音编排和混音胶水代码。

## 5 分钟快速上手

适用：Grok Bot、Claude Code、Codex，或任何会阅读 `SKILL.md` 的编码代理。把本仓库（或其中的 `SKILL.md`）交给代理，并明确要求它**先读 `SKILL.md` 与 `THIRD_PARTY_NOTICES.md`**。

### 1. 安装模板与 Remotion

```bash
git clone <this-repo-url> faceless-remotion-skill
cd faceless-remotion-skill
npm install
cd template && npm install && cd ..
```

使用 Remotion 前，请先确认自己是否符合 [Free License](https://www.remotion.dev/docs/license)（个人、≤3 人营利组织、非营利、评估），否则需购买 Company License。

### 2. 安装官方 Remotion Agent Skills（推荐，但不要拷贝进本仓库）

在 `template/` 工程内执行官方命令：

```bash
cd template
npx remotion skills add
```

文档：https://www.remotion.dev/docs/cli/skills

### 3. 准备字体、网页截图与 BGM

```bash
# Debian / Ubuntu 示例：先安装官方 Noto CJK，再复制 Regular/Bold 到模板字体目录
# sudo apt install fonts-noto-cjk fonts-noto-cjk-extra
# 将 Noto Sans SC / Noto Serif SC 的 Regular 与 Bold 放到：
#   template/public/fonts/NotoSansSC-Regular.otf
#   template/public/fonts/NotoSansSC-Bold.otf
#   template/public/fonts/NotoSerifSC-Regular.otf
#   template/public/fonts/NotoSerifSC-Bold.otf

npm install
npx playwright install chromium
node scripts/capture_web.mjs \
  --url https://github.com/remotion-dev/skills \
  --out template/public/capture.png
```

然后**手动**从 Mixkit 下载示例曲《Digital Clouds》（或你选择的其它已授权曲目），保存为 `template/public/bgm.mp3`，并留下作者与来源记录。

### 4. 配置配音（自备 Key，仓库内没有真实密钥）

```bash
cp .env.example .env          # .env 已被 gitignore
# 编辑 .env，填入你自己的 MINIMAX_API_KEY
# 国内站保持 MINIMAX_API_BASE=https://api.minimaxi.com
# 国际站可改为 https://api.minimax.io
set -a && source .env && set +a
python3 scripts/gen_minimax_tts.py \
  --script template/examples/sample-script.json
```

脚本只从环境变量读取密钥，并会拒绝在日志中打印密钥或 Authorization 头。

### 5. 渲染并混音

```bash
cd template
npx remotion render FacelessVideo out/raw.mp4 --gl=angle
cd ..
python3 scripts/mix_bgm_ducking.py \
  --raw template/out/raw.mp4 \
  --out template/out/final.mp4 \
  --sfx
```

默认构图：`1080×1920`、`30 fps`。混音目标：人声两遍 `loudnorm` 到 **-16 LUFS**，BGM 先垫到约 `-17.5 dB`，`sidechaincompress`（threshold=0.05，ratio=4，attack=20ms，release=400ms），片头 0.5s 淡入、片尾约 2.5s 淡出，总线 `alimiter` 把真峰值限制在约 -1 dBTP，封装 H.264 + AAC + `+faststart`。

换新选题时，只需改 `template/examples/sample-script.json`（或复制一份自己的脚本 JSON），不要把文案写死在组件里。

## 环境变量

| 变量 | 必需 | 说明 |
| --- | --- | --- |
| `MINIMAX_API_KEY` | 使用 MiniMax 配音时必需 | 只从环境变量读取；脚本会拒绝在日志中打印密钥或 Authorization 头 |
| `MINIMAX_API_BASE` | 可选，默认 `https://api.minimaxi.com` | 国内站用该默认值；国际站可设为 `https://api.minimax.io` |

获取 Key：https://platform.minimaxi.com/ 或 https://www.minimax.io/ 。**本仓库、提交记录和示例文件中不得出现真实 Key、Cookie、账号或本机绝对路径。**

## 仓库结构

```
SKILL.md                      给 Agent 阅读的通用配方
scripts/
  capture_web.mjs             Playwright 高清网页截图
  gen_minimax_tts.py          MiniMax speech-2.8-hd + 词级时间戳
  mix_bgm_ducking.py          FFmpeg 人声闪避 + -16 LUFS 混音
template/
  examples/sample-script.json 示例口播与卡片数据（改这个就能换题）
  src/components/             杂志开场卡 / 对比卡 / 浏览器高亮卡 /
                              要点卡 / 波形卡 / 结尾互动卡
  src/Subtitles.tsx           玻璃字幕条
  src/ChapterBar.tsx          章节进度条
```

## 评论区分享话术（平台通用，可直接改链接）

不要写「我们开源了一个剪辑引擎 / 我们做了 Remotion / 背景乐是我们的」。建议：

> 这条不出镜短视频的制作工作流开源在 GitHub：＜仓库链接＞。
> 渲染用的是开源项目 Remotion（请自行遵守 [Remotion 官方许可证](https://www.remotion.dev/docs/license)，大公司可能需要付费许可）；杂志风信息卡、字幕胶囊和高亮框是我们整理的模板。
> 配音需要你自己准备 MiniMax 等 TTS 的 Key；示例背景乐来自 Mixkit《Digital Clouds》（Alejandro Magaña），请到官网下载并遵守 Mixkit 授权，不要把别人的音乐说成自己的。


## 渲染避坑（务必看一眼）

- **不要**在背景噪点上使用 `mixBlendMode: 'multiply'`，也**不要**把 `transform` 打在覆盖全屏背景的根级 `AbsoluteFill` 上。这会触发 Chrome 合成器大约 512px 的垂直重影，并在片尾闪烁。所有淡入淡出和位移必须放进带 `overflow: hidden` 的内层 `BeatFrame`。
- `Sequence` 重叠必须与 `CROSSFADE`（默认 14 帧）严格 1:1；最后一拍不要淡出到空背景。
- 科技 / 营销口播优先用 MiniMax 音色 `Chinese (Mandarin)_Sincere_Adult`（真诚青年），减少官方播音腔。
- 竖屏构图把信息沉到中下区，字幕胶囊距底约 160px，不要留下大块空场。

## 许可

- 本仓库原创模板与脚本：MIT，见 [LICENSE](./LICENSE)。
- 所有上游依赖：见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。使用 Remotion 前请先确认你是否符合 Free License，或是否需要购买 Company License。
