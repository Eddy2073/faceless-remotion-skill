# Third-Party Notices / 上游项目与第三方声明

This repository is a **workflow integration and original visual template**.
It is not a fork of Remotion, and it does not relicense Remotion or any other
upstream project. The MIT License in `LICENSE` covers only the original
scripts, templates, and documentation in this repository.

本仓库是「无出镜 9:16 竖屏 Remotion 视频工作流整合与模板适配」，**不是**
Remotion 的衍生发行版，也不会把上游项目改成 MIT。以下许可证均以各项目
官方文本为准；商业使用前请自行复查。

核查日期：2026-12-03（Asia/Shanghai）。

## 1. Remotion（核心渲染引擎，务必阅读）

| 项 | 内容 |
| --- | --- |
| 项目 | Remotion（`remotion`, `@remotion/cli`, `@remotion/fonts`） |
| 作者 / 组织 | Remotion / remotion-dev |
| 源码 | https://github.com/remotion-dev/remotion |
| 官网 | https://www.remotion.dev |
| 官方许可证 | [Remotion License](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md)（**不是 MIT、不是 Apache-2.0**） |
| 许可说明与定价 | https://www.remotion.dev/docs/license |
| FAQ | https://www.remotion.dev/docs/license/faq |
| 条款 | https://www.remotion.dev/docs/terms |
| 本仓库钉选版本 | 4.0.369（见 `template/package.json`） |

官方 `LICENSE.md`（main 分支，2026-12-03 查阅）的要点：

- **Free License** 适用于：个人；不超过 3 名雇员的营利组织；非营利 / 非牟利组织；以及尚未投入商业使用的评估场景。
- 符合 Free License 的主体，可以为了制作视频和图片而免费使用（含商业用途），并可为自己的用例修改软件，或向 Remotion 贡献修复。
- **不允许**复制或修改 Remotion 代码，用于出售、出租、许可、再许可或再分发你自己的 Remotion 衍生品。
- 若你**不属于** Free License 适用范围，必须购买 **Company License**。公司规模按「共同运营同一 Remotion 项目的相关方总人数」计算，计入全部人员，而不仅是 Remotion 使用者。4 人及以上通常需要公司许可（以官方条款与 FAQ 为准）。
- Remotion 5.0 的许可条款会有调整，详见官方说明：https://github.com/remotion-dev/remotion/pull/3750 。本模板钉选的是 4.x，但仍应在升级前重读官方条款。

本仓库只通过 npm 依赖 Remotion，**没有拷贝 Remotion 源码**。

## 2. remotion-dev/skills（官方 Agent Skills，请从官方入口安装）

| 项 | 内容 |
| --- | --- |
| 项目 | Remotion Agent Skills |
| 作者 / 组织 | remotion-dev |
| 仓库 | https://github.com/remotion-dev/skills |
| 文档 | https://www.remotion.dev/docs/cli/skills |
| 官方安装 | 在已有 Remotion 工程内：`npx remotion skills add` ；或：`npx skills add remotion-dev/skills` |

截至 2026-12-03，公开资料显示该仓库**未声明 SPDX / 常见开源许可证**。没有许可证并不等于可以自由再分发。因此：

- 本仓库**不包含** `remotion-dev/skills` 的任何文件或衍生拷贝；
- 请用户自行从官方命令安装，并遵守 Remotion 的许可与该仓库当时公示的条款；
- 不要把官方 skills 源码复制进本仓库后再当作自己的作品发布。

## 3. kajisho5/ffmpeg-skill（混音流程的灵感来源，未搬运源码）

| 项 | 内容 |
| --- | --- |
| 项目 | ffmpeg-skill |
| 作者 / 组织 | kajisho5 |
| 仓库 | https://github.com/kajisho5/ffmpeg-skill |
| 在本工作流中的角色 | 本地 FFmpeg 封装与人声闪避混音的思路参考 |
| 本仓库关系 | **没有拷贝**该仓库源码。`scripts/mix_bgm_ducking.py` 是自行编写的胶水脚本，直接调用本机 FFmpeg 的 `sidechaincompress`、`loudnorm` 与 `alimiter`。 |

使用该上游项目时，请自行查阅其当时公示的许可证与条款。

## 4. 本仓库使用、但未 vendor 的其它软件

| 项目 | 用途 | 官方地址 | 许可证（2026-12-03 常规公示） |
| --- | --- | --- | --- |
| React / React DOM 19 | UI 运行时（Remotion 依赖） | https://github.com/facebook/react | MIT |
| Playwright | 公开网页截图 | https://github.com/microsoft/playwright | Apache-2.0 |
| FFmpeg | 人声规范、BGM 闪避、混音、封装 | https://ffmpeg.org / https://github.com/FFmpeg/FFmpeg | LGPL 2.1+（若发行版开启 GPL 组件则为 GPL；以你本机构建为准） |

## 5. 字体：Noto CJK（SIL OFL 1.1）

| 项 | 内容 |
| --- | --- |
| 项目 | Noto Sans CJK / Noto Serif CJK（本模板默认使用简体 SC） |
| 上游 | https://github.com/notofonts/noto-cjk |
| Sans 许可 | https://github.com/notofonts/noto-cjk/blob/main/Sans/LICENSE |
| Serif 许可 | https://github.com/notofonts/noto-cjk/blob/main/Serif/LICENSE |
| 许可证 | SIL Open Font License 1.1 |

本仓库**不附带**官方字体文件。请从上游安装后，将 Regular / Bold 放到 `template/public/fonts/`（或先做子集化）。若你对外分发子集字体，必须同时保留 SIL OFL 1.1 文本与保留字体名相关义务。

## 6. 背景音乐：Mixkit（示例曲，不附带音频文件）

示例工作流曾使用、且建议作为入门曲目的是：

| 项 | 内容 |
| --- | --- |
| 曲名 | Digital Clouds |
| 作者 | Alejandro Magaña (A. M.) |
| 来源 | Mixkit（Envato） |
| 列表页 | https://mixkit.co/free-stock-music/electronic/ |
| 许可证 | Mixkit Stock Music Free License |
| 许可说明 | https://mixkit.co/license/ 与 https://mixkit.co/license/modal/musicFree/ |
| 用户条款 | https://mixkit.co/terms/ |

官方 Stock Music Free License 的常见要点（请以官方页面为准，发布前复查）：

- 可用于免费或商业的网页、社交媒体、网络点播、播客与网络广告视频；
- 不可用于 CD/DVD、电子游戏、电视或广播；
- 不可做成纯音乐混音、不可声称为自己的作品、不可拿去版权登记或权利管理组织注册；
- 署名非强制，但建议在视频简介或文字说明中致谢作者与 Mixkit。

**不要把 Mixkit 的 MP3 提交进本 git 仓库，也不要把该音乐说成是本仓库作者创作的。**
下载后保存为 `template/public/bgm.mp3`，并留下出处记录。

## 7. 配音：MiniMax 等商业 / 第三方 API

| 项 | 内容 |
| --- | --- |
| 服务 | MiniMax 文本转语音 `t2a_v2`（示例模型 `speech-2.8-hd`） |
| 国内平台 | https://platform.minimaxi.com/ 与默认 `MINIMAX_API_BASE=https://api.minimaxi.com` |
| 国际平台 | https://www.minimax.io/ 与 `https://api.minimax.io` |
| 许可 | 专有商业 API，需你自己的账号与密钥，遵守 MiniMax 服务条款与费用政策 |
| 本仓库关系 | 仅包含我们编写的调用胶水脚本；**不包含** MiniMax 的模型、SDK 源码或任何 API Key |

## 8. 运行时截图与品牌

`scripts/capture_web.mjs` 可截取公开页面。默认示例 URL 是
https://github.com/remotion-dev/skills 。截图中的页面设计、商标与文案
属于原网站及其权利人，本仓库不主张这些权利，也不把截图文件默认纳入版本库。

## 9. 明确不是本仓库作品的内容

以下内容**没有**被复制进本仓库，也请不要在传播时说成是「我们做的引擎 / 我们做的官方 skills / 我们做的配乐 / 我们做的字体」：

- Remotion 渲染器与 Studio；
- `remotion-dev/skills` 官方 Agent Skills；
- `kajisho5/ffmpeg-skill` 的源码；
- Mixkit 曲目与其它库存音乐；
- Noto 官方字体源文件；
- MiniMax 等语音模型与接口本身。

本仓库自己的部分是：9:16 杂志纸感视觉规范与 React 模板、字幕胶囊与高亮框组件、
节拍编排、FFmpeg 混音参数脚本、网页截图流程，以及这份把上游出处写清楚的文档。
