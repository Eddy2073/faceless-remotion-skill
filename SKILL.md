---
name: faceless-remotion-video
description: 制作无出镜 9:16 竖屏科技/营销信息卡短视频时使用：用 Playwright 抓取真实网页截图、Remotion 杂志纸感卡片与玻璃字幕、MiniMax speech-2.8-hd 配音，以及 FFmpeg BGM 人声闪避混音。本 Skill 是工作流整合与模板适配，渲染引擎是 Remotion（须遵守官方 Remotion License），不要把上游项目说成是自己的。
---

# 无出镜 Remotion 杂志风短视频制作 Skill

用于生产高审美、无需真人出镜的 9:16 竖屏短视频（科技资讯、AI 工具解读、营销观点、产品拆解）。覆盖：

口播与节拍规划 → 合规素材抓取 → 配音与词级时间轴 → Remotion 信息卡渲染 → 无版权 BGM 人声闪避混音 → 质检交付。

**定位（必须遵守）：** 这是工作流整合与原创视觉模板，不是新的渲染引擎。核心渲染依赖 [Remotion](https://www.remotion.dev)，许可是公司规模分级的 [Remotion License](https://www.remotion.dev/docs/license)，**不是 MIT**。官方 Agent Skills 只能通过上游命令安装，不要把 `remotion-dev/skills` 的文件复制进本仓库或改名发布。完整出处见同目录 `THIRD_PARTY_NOTICES.md` 与 `README.md`。

## 0. 上游安装（不要 vendor 官方 skills）

在 `template/` Remotion 工程内安装官方最佳实践：

```bash
cd template
npm install
npx remotion skills add
```

文档：https://www.remotion.dev/docs/cli/skills
仓库：https://github.com/remotion-dev/skills

钉选示例：`remotion` / `@remotion/cli` / `@remotion/fonts` `4.0.369`。

使用 Remotion 前，先让用户确认自身是否符合 Free License（个人、≤3 人营利组织、非营利、评估），否则需购买 Company License。官方说明：https://www.remotion.dev/docs/license

## 1. 脚本分段与节拍规划

1. 根据主题、口播稿或目标网页 URL，拆成 4～6 个短节拍。30 秒成片中文控制在 110～140 字；完整干货版约 45–60 秒。
2. 每个节拍换一种信息结构，禁止每页套同一张 PPT 卡片只改字。把内容写进一份脚本 JSON（从 `template/examples/sample-script.json` 复制），不要把文案硬编码进 React 组件：
   - `hook` **开场钩子卡**：大衬线标题 + 短副标题 + 关键词胶囊，并用统计条或流程预览填满中下屏
   - `compare` **对比卡**：左右方案对照，用超大数字或价格锚点
   - `browser` **网页证据卡**：真实公开网页截图 + 浏览器窗框 + Ken Burns 缓推 + 关键区域高亮框
   - `points` **要点卡**：2～4 张杂志风卡片错落弹性入场（`spring()`）
   - `waveform` **听感说明卡**：用波形或步骤说明配音与闪避，不要堆文字
   - `close` **结尾互动卡**：结论 + 评分 / 提问，引导评论。结尾节拍不要做淡出闪白
3. 卡片内容必须沉在中下区域（舞台底部给字幕胶囊留白，但不要让下半屏空着）。
4. 口播、字幕短语和卡片文案以同一份脚本 JSON 为准，避免画面和口播各说各话。

## 2. 合规素材抓取

- **网页 / 产品 / 官方公告证据**：用 Playwright 抓取**公开页面**的高分辨率截图（建议 `deviceScaleFactor=2`，宽度约 1280 CSS 像素），保存到 `template/public/`。

  ```bash
  node scripts/capture_web.mjs \
    --url https://github.com/remotion-dev/skills \
    --out template/public/capture.png
  ```

- **严禁**：手绘或生成假的社交 / 聊天软件界面；伪造官方 Logo 或「官方截图」；把未授权的第三方视频直接切片进成片；默认用下载器抓取受版权保护的第三方视频。
- **补充 B-roll**：只用 Pexels、Pixabay、Coverr、Mixkit 等明确免费授权的图库，并留下源地址。
- 不要把第三方网站截图或库存音频默认提交到 git。

## 3. 自然中文配音与词级时间轴

优先读取环境变量 `MINIMAX_API_KEY` 调用 MiniMax `t2a_v2`（**严禁打印、回显、写入仓库或日志**）：

- 请求基址来自 `MINIMAX_API_BASE`（默认 `https://api.minimaxi.com`），完整路径为 `{BASE}/v1/t2a_v2`。国内账号用默认值；鉴权失败再回退 `https://api.minimax.io/v1/t2a_v2`。
- 默认模型：`speech-2.8-hd`（备选 `speech-02-hd`）。
- 科技 / 营销口播要去掉官方播音腔，优先使用 MiniMax 音色 `Chinese (Mandarin)_Sincere_Adult`（真诚青年），写在脚本 JSON 的 `voice.voiceId`；语速约 `1.04`–`1.08`。不要默认用偏播音腔或过亮的「精英青年」作为第一选择。口播里可用 `<#0.14#>` 这类停顿标记，字幕 tokens 保持干净短语。
- 按节拍合成，写出 `template/public/narration.mp3` 与 `template/src/data/timings.json`，保证节拍起止和逐词 / 短语高亮对齐。

```bash
cp .env.example .env   # 然后填入用户自己的 Key，切勿提交
set -a && source .env && set +a
python3 scripts/gen_minimax_tts.py --script template/examples/sample-script.json
```

没有 `MINIMAX_API_KEY` 时：向用户索取，不要假装已经配好拟真人声，也不要承诺「和某条样片完全同款声线」。

MiniMax 是专有商业 API，用户自备账号与费用，遵守其服务条款：https://platform.minimaxi.com/ 或 https://www.minimax.io/

## 4. Remotion 杂志纸感视觉规范（本仓库原创模板）

本模板在 `template/src/`，不是官方 Remotion 示例的再包装。组件由脚本 JSON 驱动，见 `template/src/components/`。

1. Composition：`FacelessVideo`，`1080×1920`、`30 fps`。`durationInFrames` 按配音总时长加约 0.5–2.4 秒淡出计算，避免尾音被切或长时间黑屏。
2. **中文字体**：通过 `@remotion/fonts` 显式加载 `template/public/fonts/` 下的 Noto Sans SC / Noto Serif SC。先在系统安装官方 [Noto CJK](https://github.com/notofonts/noto-cjk)（SIL OFL 1.1），再把 Regular / Bold 放进该目录。禁止依赖系统默认英文字体导致方块乱码。
3. **色彩与版式（见 `template/src/theme.ts` 与 `template/src/motion.ts`）**：
   - 纸色底 `#F3EEE4`，主墨 `#1C1712`，弱墨 `#5C554C` / `#8A7F74`
   - 强调暖橙 `#D4522F`，高亮金 `#E8B86D` / `#F3D7A0`，点缀松绿 `#2C4F48`
   - 卡片半透明象牙 `rgba(255, 252, 247, 0.86)`，软阴影，不要荧光渐变网红风
   - 标题用衬线（Noto Serif SC），正文与字幕用无衬线（Noto Sans SC）
   - 舞台顶部约 124px、底部约 272px 留白，把内容用 `sinkStyle` 沉到字幕胶囊（距底 160px）之上，让胶囊紧贴内容区
   - 竖屏 9:16 必须保持**中下区构图饱满**：用流程预览、对比卡、要点卡或统计条填满下半屏，避免约 40% 时段下半屏大块留白
   - 手机小屏可读：少字、大字号
4. **动效与 Chrome 合成器避坑（必须遵守，否则会出现约 512px 的垂直重影和结尾闪烁）**：
   - 节拍之间 `CROSSFADE = 14` 帧交叉淡化，`Sequence` 重叠必须与 `CROSSFADE` **严格 1:1**，禁止 2 倍重叠造成叠画闪烁。
   - 所有淡入淡出、位移、缩放统一收进带 `overflow: hidden` 的内层 `BeatFrame`（见 `template/src/BeatFrame.tsx`）。**禁止**把 `transform` / `filter` 打在覆盖全屏背景的根级 `AbsoluteFill` 上。
   - 背景纸纹（`template/src/Background.tsx`）保持静态，**严禁**再给噪点层加 `mixBlendMode: 'multiply'`。`multiply` 叠加根级 `transform` 会触发 Chrome 合成器按约 512px 的图块错位重影，片尾尤其明显。
   - 最后一拍必须 `fadeOut={false}`，不要淡出到空纸底，避免结尾闪退。
   - 卡片入场用 `spring()`（过冲后回弹），禁止硬切闪白。网页证据卡使用缓慢 Ken Burns（缩放 + 微平移），高亮框对准截图上的真实区域，必要时对关键文字推近放大。
5. **字幕胶囊（`template/src/Subtitles.tsx`）**：底部深色半透明玻璃条，距底约 **160px**（`SUBTITLE_BOTTOM`），紧贴被 `sinkStyle` 沉下来的中下内容区。当前词 / 短语金色底深色字，其余词浅色；同一分句保持在胶囊内，不要一词一行或中途把整条字幕卸掉。
6. 先渲染含人声的裸成片 `template/out/raw.mp4`（H.264 + AAC）：

   ```bash
   cd template
   npx remotion render FacelessVideo out/raw.mp4 --gl=angle
   ```

## 5. 无版权 BGM 与 FFmpeg 人声闪避

混音思路参考了 [kajisho5/ffmpeg-skill](https://github.com/kajisho5/ffmpeg-skill)，但本仓库使用自行编写的 `scripts/mix_bgm_ducking.py`，不要拷贝上游源码。

1. 用户自行从 Mixkit、Pixabay、Pexels 等授权曲库下载纯音乐。下载后用 `ffprobe` 确认是完整音频流，而不是 HTML 报错页。
2. 示例曲（**不要写入仓库，也不要称为本项目原创**）：
   - Mixkit《Digital Clouds》，作者 Alejandro Magaña (A. M.)
   - 列表页：https://mixkit.co/free-stock-music/electronic/
   - 许可：https://mixkit.co/license/modal/musicFree/
   - 保存为 `template/public/bgm.mp3`
3. 混音标准：
   - 人声：两遍 `loudnorm`，目标综合响度 **-16 LUFS**，TP -1.5 dB
   - BGM：先降至约 `-17.5 dB`，`sidechaincompress`（`threshold=0.05`，`ratio=4.0`，`attack=20ms`，`release=400ms`）
   - 片头 0.5s 淡入，片尾约 2.5s 淡出
   - 总线 `alimiter`（limit≈0.891，约 -1 dBTP）
   - 封装 H.264 + AAC 192 kbps + `+faststart`
   - `--sfx` 可用 FFmpeg lavfi 原创合成轻量 tick / pop / whoosh（约 -23.5～-26 dB），不要去下载第三方音效包

```bash
python3 scripts/mix_bgm_ducking.py \
  --raw template/out/raw.mp4 \
  --out template/out/final.mp4 \
  --sfx
```

## 6. 交付前强制质检闭环

必须全部满足后再交付：

1. `ffprobe`：`1080×1920`、`30 fps`、H.264 视频 + AAC 音频、时长与配音一致、有 `+faststart` 更佳。
2. 响度：FFmpeg `ebur128` 综合响度接近 **-16 LUFS**（容差约 ±1.5 LU），`max_volume < 0 dB`，真峰值低于 0 dBTP，片尾 BGM 平滑淡出，人声清晰不被音乐盖住。
3. **视觉抽检（脚本不能替代）：** 从成片抽取每一拍 PNG 以及最后一帧，逐张确认：
   - 中文无方块、无截断、无重叠
   - 高亮框对准真实截图的目标区域
   - 字幕不遮挡卡片关键信息
   - 中下屏有信息锚点，没有大块空场
   - 转场和结尾没有闪白、闪退或叠画
   - 没有假社交截图或伪造官方界面
   - 若任何一项失败：修改脚本 JSON 或模板后重新渲染、重新混音、重新抽帧，直到通过再交付

## 7. 发布时的诚实署名

在任何平台的评论区放 GitHub 链接时，必须同时说明：

- Remotion 是上游渲染项目，用户要自己遵守 Remotion License；
- 本仓库提供的是模板与工作流；
- 配音 Key 与 BGM 需用户自备，示例音乐来自 Mixkit 等，不得据为己有。

可直接使用 `README.md` 文末的评论区话术。
