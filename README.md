# VoiceForge AI · 声铸

**在浏览器里写稿、比较音色、生成可下载的英语语音。**

VoiceForge AI 是一间运行在本机的语音工作台。它用
[Transformers.js](https://huggingface.co/docs/transformers.js) 运行
Microsoft SpeechT5 与 HiFi-GAN，把文本合成、播放和 WAV 导出留在同一个浏览器标签内，
不需要应用后端或推理 API Key。

[界面说明](#界面) · [快速开始](#快速开始) · [工作方式](#工作方式) · [开发](#开发)

## 为什么做它

普通的 TTS 演示通常把输入、等待和结果拆成不同页面。VoiceForge 把它们放进同一条音轨：
模型第一次准备时就可以写脚本和试听音色，生成后直接在波形上定位、暂停、变速或下载。
文本不会作为请求发送到 VoiceForge 服务器，因为项目没有接收文本的服务器。

> **运行边界**：计算在本机浏览器完成。首次使用仍需联网获取模型权重和选定音色的声纹，
> 下载内容由浏览器缓存。

## 界面

- **音轨** — 显示脚本占位预览；有音频后替换为解码得到的真实振幅。支持暂停、续播、回开头、
  拖动定位、0.75×–1.5× 倍速和 16 kHz WAV 下载。
- **脚本** — 最多 1000 字符，实时字符计数，支持填充示例、清空和 `Ctrl/⌘ + Enter` 提交。
  空稿或超限在离焦、提交后提示，并把焦点送回输入区。
- **音色架** — 7 个 CMU Arctic 英语预设。原生单选决定生成音色，独立按钮试听固定短句，
  试听不会改变所选音色。试听后可以一键返回本次合成结果。
- **模型状态** — Worker 只上报真实下载进度。权重大小尚未确定时显示“准备中”，
  下载失败时给出重新加载入口。
- **本页记录** — 记住当前标签页完成过的脚本与音色，刷新后清空。

默认脚本是 `I love KeKe`。英文预设按英语音素工作。

## 快速开始

需要 Node.js 20+ 与 pnpm。

```bash
pnpm install
pnpm dev
```

打开终端显示的本地地址。生产构建与本地预览：

```bash
pnpm build
pnpm preview
```

构建会先执行 `tsc --noEmit`，再运行 Vite 生产打包。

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

| 模块                             | 职责                                                |
| -------------------------------- | --------------------------------------------------- |
| `src/App.tsx`                    | 工作台布局、表单提交、本页记录、试听与输出切换      |
| `src/hooks/useAudioGenerator.ts` | Worker 生命周期、真实进度、生成队列与 Blob URL 释放 |
| `src/worker.ts`                  | 单例加载 SpeechT5、音色向量缓存、推理与 WAV 编码    |
| `src/components/AudioPlayer.tsx` | 单一音轨、原生播放控件、真实峰值解码                |
| `src/components/ModelStatus.tsx` | 加载、就绪、失败与重试状态                          |
| `src/index.css`                  | 深墨、琥珀、珊瑚色令牌、响应式与减少动态效果规则    |
| `public/samples/`                | 由本项目的 SpeechT5 Worker 生成的 7 个固定试听片段  |

### 本地计算，明确的数据边界

- **模型**：`Xenova/speecht5_tts` 与 `Xenova/speecht5_hifigan` 的量化 ONNX 权重。
- **音色**：CMU Arctic 的 7 个说话人向量，首次试听或生成时从 Hugging Face 数据集读取。
- **隐私**：脚本文本只存在于 React 状态、Worker 与本地 WAV Blob，不经过应用后端。
- **离线**：模型下载并缓存后，已加载的模型和已缓存音色可继续使用；新音色仍需其声纹文件。
- **清理**：重试或生成新结果时释放旧 Blob URL，卸载时清理 Worker。

## 设计

完整的配色、字体角色、布局、状态、动效和反模式见 [DESIGN.md](./DESIGN.md)。
界面采用高对比度音频控制台：深墨表面承载波形，琥珀用于选择与主操作，珊瑚用于波形尾端和错误，
薄荷色用于本地就绪。焦点使用可见描边，加载与生成动画遵守 `prefers-reduced-motion`，
界面提供强制颜色模式的基础适配。

交互层使用原生按钮、输入框、单选、范围滑杆、进度条和 `<dialog>`，键盘操作与触摸目标均纳入布局。

## 开发

```bash
pnpm typecheck    # TypeScript 类型检查（当前 tsconfig）
pnpm lint         # ESLint + typescript-eslint
pnpm format:check # Prettier 检查
pnpm build        # 类型检查 + 生产构建
```

技术栈：React 19、TypeScript、Vite 6、Tailwind CSS 4、@xenova/transformers 2.17、
Lucide React。项目不依赖付费模板或远程推理服务。

## 已知约束

- SpeechT5 当前预设面向英语，不能当作中文多语种 TTS。
- 首次模型下载量取决于上游量化权重，耗时由网络决定；浏览器缓存策略决定再次打开的速度。
- 生成速度取决于设备 CPU，长文本会增加等待时间；每次提交上限为 1000 字符。
- 测试与截图由维护者按发布版本手动验收，仓库不附带测试框架或自动化套件。

## 参考与致谢

- [Transformers.js](https://huggingface.co/docs/transformers.js) 与 Xenova 的 ONNX 模型导出。
- [Microsoft SpeechT5](https://huggingface.co/microsoft/speecht5_tts) 与
  [CMU Arctic](http://festvox.org/cmu_arctic/) 英语音色数据。
- 信息组织参考了
  [ElevenLabs 的选音与试听模式](https://elevenlabs.io/docs/eleven-creative/quickstart)
  和 [Audacity 的音轨时间尺](https://manual.audacityteam.org/man/timeline.html)；
  只借鉴交互组织，没有复制其品牌资产或界面。

原始项目由 [WildBlue58](https://github.com/WildBlue58) 维护。
