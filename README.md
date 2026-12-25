<div align="center">

# VoiceForge AI · 声铸

**在浏览器里写稿、比较音色、生成可下载的英语语音。**

把脚本编辑、7 种英语音色试听、SpeechT5 端侧合成、真实波形播放和 16 kHz WAV 导出放进同一条音轨。
模型在浏览器内运行，不需要应用后端或推理 API Key。

<p>
  <a href="https://voice-forge-ai.vercel.app"><img src="https://img.shields.io/badge/在线体验-VoiceForge_AI-D97706?style=flat-square&logo=vercel&logoColor=white" alt="在线体验 VoiceForge AI" /></a>
  <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Transformers.js-2.17-F59E0B?style=flat-square" alt="Transformers.js 2.17" />
  <img src="https://img.shields.io/badge/推理位置-浏览器本地-10B981?style=flat-square" alt="浏览器本地推理" />
</p>

<p>
  <a href="#真实演示"><strong>真实演示</strong></a> ·
  <a href="#产品实景"><strong>产品实景</strong></a> ·
  <a href="#核心体验"><strong>核心体验</strong></a> ·
  <a href="#30-秒上手"><strong>30 秒上手</strong></a> ·
  <a href="#工作方式"><strong>工作方式</strong></a> ·
  <a href="#设计说明"><strong>设计说明</strong></a> ·
  <a href="#已知边界"><strong>已知边界</strong></a>
</p>

<br />

<a id="真实演示"></a>
<img src="docs/screenshots/voiceforge-demo.gif" alt="VoiceForge AI 真实演示：模型就绪后点击生成，真实波形自动播放并支持回放" width="100%" />

<sub>实机演示。使用默认脚本 <code>I love KeKe</code>，从模型就绪状态点击生成，随后自动播放并回放真实波形。画面取自本地开发服务器的真实交互。</sub>

</div>

---

## 为什么做 VoiceForge AI

浏览器端 TTS 演示经常把输入、等待和结果拆到不同页面，试听音色时还会覆盖当前生成结果。VoiceForge 把整条流程收进一个单页语音工作台，让写稿、试听、合成和回放都在同一条音轨上完成。

- **一条音轨完成闭环**：脚本占位预览、合成等待、真实振幅波形、播放定位、倍速和 WAV 下载共用同一个播放器。
- **隐私边界清晰**：脚本文本只存在于 React 状态、Web Worker 和本地 Blob，不经过任何应用服务器。
- **状态来自真实事件**：模型加载展示 Worker 上报的下载进度，音色试听使用项目自带的 7 个固定试听句，本页记录只保存当前标签页完成过的生成。
- **端侧能力透明**：界面直接展示编码器、解码器与声码器的就绪状态，以及运行位置、导出格式和脚本上限。

> **运行边界**：推理在本机浏览器完成。首次使用仍需联网下载 SpeechT5 与 HiFi-GAN 权重组，以及所选音色的声纹向量，下载内容由浏览器缓存。

## 产品实景

<table>
  <tr>
    <td width="64%" valign="top">
      <img src="docs/screenshots/voiceforge-generated.png" alt="VoiceForge AI 桌面端：真实波形、单音轨播放器与音色架" width="100%" />
      <p><strong>真实波形与单音轨播放器</strong><br />合成完成后，脚本预览占位会替换为解码得到的真实振幅。支持暂停、续播、回到开头、拖动定位、0.75×–1.5× 倍速和 16 kHz WAV 下载，右侧同步展示模型组件与 7 个音色。</p>
    </td>
    <td width="36%" valign="top">
      <img src="docs/screenshots/voiceforge-mobile.png" alt="VoiceForge AI 手机端全页布局" width="100%" />
      <p><strong>390 px 移动端完整布局</strong><br />音轨、编辑器、模型状态和音色架纵向排列，时间刻度精简为 0% / 50% / 100%，触摸目标补足，页面无横向溢出。</p>
    </td>
  </tr>
</table>

## 核心体验

| 区域 | 用户获得什么 |
| :--- | :--- |
| **音轨** | 生成前显示明确标注为“脚本波形预览”的占位波形，生成后替换为真实振幅。支持暂停、续播、回到开头、定位、0.75×–1.5× 倍速和 WAV 下载。 |
| **脚本** | 最多 1000 字符，实时字符计数，支持填入示例、清空与 `Ctrl/⌘ + Enter` 提交。空稿或超限在离焦、提交后提示，并把焦点送回输入区；输入法组字期间不会误触发提交。 |
| **音色架** | 7 个 CMU Arctic 英语预设。原生单选决定生成音色，独立按钮试听固定短句，试听不会改变所选音色；试听后可以一键返回本次合成结果。 |
| **模型状态** | Worker 只上报真实下载进度。权重大小尚未确定时显示“准备中”和不确定进度条，下载失败时提供重新加载入口。 |
| **使用说明** | 原生 `<dialog>` 解释输入、试听、生成与下载流程，并列出当前页面完成过的生成记录。 |
| **本页记录** | 记住当前标签页完成过的脚本摘要、所用音色与时间，刷新后清空。 |

默认脚本是 `I love KeKe`。英语预设按英语音素工作，更适合英文文本。

## 30 秒上手

在线体验：[https://voice-forge-ai.vercel.app](https://voice-forge-ai.vercel.app)

或在本机运行，需要 Node.js 20+ 与 pnpm。

```bash
pnpm install
pnpm dev
```

打开终端显示的本地地址。生产构建与本地预览：

```bash
pnpm build
pnpm preview
```

`pnpm build` 会先执行 `tsc --noEmit`，再运行 Vite 生产打包。

## 工作方式

```mermaid
flowchart LR
  A[脚本编辑器] -->|Ctrl/⌘ + Enter| B[React 工作台]
  B -->|postMessage| C[Web Worker]
  C --> D[Tokenizer]
  D --> E[SpeechT5 Encoder / Decoder]
  E --> F[HiFi-GAN Vocoder]
  F --> G[PCM 波形]
  G --> H[WAV 编码]
  H -->|Blob| B
  B --> I[单音轨播放器]
  I --> J[本地下载]
```

| 模块 | 职责 |
| :--- | :--- |
| `src/App.tsx` | 工作台布局、表单提交、本页记录、试听与输出切换 |
| `src/hooks/useAudioGenerator.ts` | Worker 生命周期、真实进度、生成队列与 Blob URL 释放 |
| `src/worker.ts` | 单例加载 SpeechT5、音色向量缓存、推理与 WAV 编码 |
| `src/components/AudioPlayer.tsx` | 单一音轨、原生播放控件、真实峰值解码 |
| `src/components/ModelStatus.tsx` | 加载、就绪、失败与重试状态 |
| `src/index.css` | 深墨、琥珀、珊瑚与薄荷色令牌，响应式与减少动态效果规则 |
| `public/samples/` | 由本项目 SpeechT5 Worker 生成的 7 个固定试听片段 |

### 本地计算与数据边界

- **模型**：`Xenova/speecht5_tts` 与 `Xenova/speecht5_hifigan` 的量化 ONNX 权重。
- **音色**：CMU Arctic 的 7 个说话人向量，首次试听或生成时从 Hugging Face 数据集读取。
- **隐私**：脚本文本只存在于 React 状态、Worker 与本地 WAV Blob，不经过应用后端。
- **离线**：模型下载并缓存后，已加载的模型和已缓存音色可继续使用；首次使用新音色仍需其声纹文件。
- **清理**：重试或生成新结果时释放旧 Blob URL，组件卸载时清理 Worker。

## 设计说明

界面采用深墨色承载波形，琥珀色标记主操作与当前选择，珊瑚色用于波形尾端与错误提示，薄荷色表示本地就绪。完整的配色角色、字体层级、布局、状态、动效和反模式记录在 [DESIGN.md](./DESIGN.md)。

交互层使用原生按钮、输入框、单选、范围滑杆、进度条和 `<dialog>`。焦点使用可见描边，关键动画遵守 `prefers-reduced-motion`，并提供强制颜色模式的基础适配。

## 开发与验证

```bash
pnpm typecheck    # TypeScript 类型检查（当前 tsconfig）
pnpm lint         # ESLint + typescript-eslint
pnpm format:check # Prettier 检查
pnpm build        # 类型检查 + 生产构建
```

技术栈为 React 19、TypeScript、Vite 6、Tailwind CSS 4、@xenova/transformers 2.17 与 Lucide React。项目不依赖付费模板或远程推理服务。

浏览器验收使用真实渲染环境检查桌面 1440×1000 与移动 390×844 视口，包括生成、试听、波形播放、下载、键盘焦点、减少动态效果与离线恢复。仓库不附带测试框架或自动化测试套件，发布前由维护者按版本手动验收。

## 已知边界

- SpeechT5 当前预设面向英语，不能当作中文多语种 TTS 使用。
- 首次模型下载量取决于上游量化权重，耗时由网络决定。浏览器缓存策略决定再次打开的速度。
- 生成速度取决于设备 CPU，长文本会增加等待时间。每次提交上限为 1000 字符。
- 音色试听播放的是固定短句，试听后需要重新选择生成动作来得到自己的脚本结果。

## 参考与致谢

- [Transformers.js](https://huggingface.co/docs/transformers.js) 与 Xenova 的 ONNX 模型导出。
- [Microsoft SpeechT5](https://huggingface.co/microsoft/speecht5_tts) 与 [CMU Arctic](http://festvox.org/cmu_arctic/) 英语音色数据。
- 信息组织参考了 [ElevenLabs 的选音与试听模式](https://elevenlabs.io/docs/eleven-creative/quickstart) 和 [Audacity 的音轨时间尺](https://manual.audacityteam.org/man/timeline.html)，只借鉴交互组织，没有复制其品牌资产或界面。
- 同类开源项目调研（Voice Studio、sherpa-onnx、Coqui TTS、Echo Mimic）帮助确认了本地优先、状态可见和架构清晰这三个取舍。

原始项目由 [WildBlue58](https://github.com/WildBlue58) 维护。
