import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AudioLines,
  BookOpen,
  Cpu,
  ExternalLink,
  Github,
  History,
  X,
} from "lucide-react";
import AudioPlayer from "./components/AudioPlayer";
import GenerateButton from "./components/GenerateButton";
import ModelStatus from "./components/ModelStatus";
import SpeakerSelector from "./components/SpeakerSelector";
import TextInputSection from "./components/TextInputSection";
import Toast from "./components/ui/Toast";
import CompatibilityWarning from "./components/ui/CompatibilityWarning";
import NetworkStatus from "./components/ui/NetworkStatus";
import {
  DEFAULT_SPEAKER,
  DEFAULT_TEXT,
  MAX_SCRIPT_LENGTH,
  SAMPLE_TEXT,
  VOICE_PRESETS,
} from "./constants";
import { useAudioGenerator } from "@hooks/useAudioGenerator";
import { useCompatibilityCheck } from "@hooks/useCompatibilityCheck";
import { useNetworkStatus } from "@hooks/useNetworkStatus";
import { validateText } from "@utils/validation";

const getPreset = (speakerId) =>
  VOICE_PRESETS.find((preset) => preset.id === speakerId) || VOICE_PRESETS[0];

function App() {
  const { isCompatible, missingFeatures, isChecking } = useCompatibilityCheck();
  const { isOnline, wasOffline } = useNetworkStatus();

  const [text, setText] = useState(DEFAULT_TEXT);
  const [selectedSpeaker, setSelectedSpeaker] = useState(DEFAULT_SPEAKER);
  const [toast, setToast] = useState(null);
  const [scriptTouched, setScriptTouched] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [preview, setPreview] = useState(null);
  const [playToken, setPlayToken] = useState(0);
  const [history, setHistory] = useState([]);

  const generatedMetaRef = useRef(null);
  const textareaRef = useRef(null);
  const historyDialogRef = useRef(null);
  const helpDialogRef = useRef(null);

  const dismissToast = useCallback(() => setToast(null), []);
  const showToast = useCallback((type, message) => {
    setToast({ id: Date.now(), type, message });
  }, []);
  const handleSuccess = useCallback(
    (message) => showToast("success", message),
    [showToast]
  );
  const handleError = useCallback(
    (message) => showToast("error", message),
    [showToast]
  );
  const handleInfo = useCallback(
    (message) => showToast("info", message),
    [showToast]
  );

  const { status, generating, progressItems, output, generateSpeech, retry } =
    useAudioGenerator(isCompatible, handleSuccess, handleError, handleInfo);

  const validation = useMemo(
    () => validateText(text, MAX_SCRIPT_LENGTH),
    [text]
  );
  const scriptError =
    !validation.isValid && (scriptTouched || submitAttempted)
      ? validation.error
      : "";

  const activeSpeaker = getPreset(selectedSpeaker);

  useEffect(() => {
    if (!output || !generatedMetaRef.current) return;
    const {
      text: submittedText,
      speakerId,
      presetName,
    } = generatedMetaRef.current;
    const now = new Date();
    setPreview(null);
    setPlayToken((value) => value + 1);
    setHistory((previous) =>
      [
        {
          id: `${now.getTime()}-${previous.length}`,
          text: submittedText,
          presetName,
          length: submittedText.length,
          time: now.toLocaleTimeString("zh-CN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          speakerId,
        },
        ...previous,
      ].slice(0, 12)
    );
  }, [output]);

  const handleTextChange = useCallback((value) => {
    setText(value);
    setSubmitAttempted(false);
    setScriptTouched(false);
  }, []);

  const handleGenerate = useCallback(
    (event) => {
      event.preventDefault();
      if (generating) return;
      if (!validation.isValid) {
        setSubmitAttempted(true);
        showToast("error", validation.error);
        textareaRef.current?.focus();
        return;
      }
      if (status === "loading") {
        showToast(
          isOnline ? "info" : "error",
          isOnline
            ? "模型仍在载入，完成后即可生成"
            : "当前离线，首次使用需要联网下载模型"
        );
        return;
      }
      if (status === "error") {
        showToast(
          "error",
          isOnline
            ? "模型尚未就绪，请重新加载模型"
            : "当前离线，请联网后重新加载模型"
        );
        return;
      }

      generatedMetaRef.current = {
        text: text.trim(),
        speakerId: selectedSpeaker,
        presetName: activeSpeaker.name,
      };
      const started = generateSpeech(text, selectedSpeaker, {
        mode: "output",
      });
      if (!started) generatedMetaRef.current = null;
    },
    [
      activeSpeaker.name,
      generateSpeech,
      generating,
      isOnline,
      selectedSpeaker,
      showToast,
      status,
      text,
      validation,
    ]
  );

  const handleScriptKeyDown = useCallback((event) => {
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key === "Enter" &&
      !event.nativeEvent.isComposing &&
      event.keyCode !== 229
    ) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }, []);

  const handlePreview = useCallback((preset) => {
    setPreview({
      url: `/samples/${preset.code.toLowerCase()}.wav`,
      preset,
    });
    setPlayToken((value) => value + 1);
  }, []);

  const handleRetry = useCallback(() => {
    setPreview(null);
    retry();
    showToast("info", "正在重新加载本地模型");
  }, [retry, showToast]);

  const openHistory = () => {
    if (historyDialogRef.current?.showModal) {
      historyDialogRef.current.showModal();
    }
  };

  const openHelp = () => {
    if (helpDialogRef.current?.showModal) {
      helpDialogRef.current.showModal();
    }
  };

  if (isChecking) {
    return (
      <main className="app-gate">
        <span className="brand-mark" aria-hidden="true">
          <AudioLines size={23} />
        </span>
        <p role="status">正在检查浏览器能力…</p>
      </main>
    );
  }

  if (!isCompatible) {
    return <CompatibilityWarning missingFeatures={missingFeatures} />;
  }

  const activePreview = preview?.url === output ? null : preview;
  const activeAudioUrl = activePreview?.url || output;
  const activeSourceLabel = activePreview
    ? "音色试听"
    : output
      ? "合成结果"
      : "脚本预览";
  const activeSourceDetail = activePreview
    ? `${activePreview.preset.name} · 固定试听句`
    : output && generatedMetaRef.current
      ? `${generatedMetaRef.current.presetName} · 由你的脚本生成`
      : `${activeSpeaker.name} · 写稿后生成音轨`;
  const previewSeed = activePreview
    ? activePreview.preset.id
    : output
      ? generatedMetaRef.current?.text || text
      : `${activeSpeaker.id}-${text}`;
  const statusLabel =
    status === "ready"
      ? "已就绪"
      : status === "error"
        ? "需重新加载"
        : "正在准备";

  return (
    <div className="app-frame" id="top">
      <NetworkStatus isOnline={isOnline} wasOffline={wasOffline} />

      {toast && (
        <Toast
          key={toast.id}
          type={toast.type}
          message={toast.message}
          duration={toast.type === "error" ? 0 : 3200}
          onClose={dismissToast}
        />
      )}

      <a className="skip-link" href="#workbench">
        跳到语音工作台
      </a>

      <header className="site-header">
        <a className="brand" href="#top" aria-label="VoiceForge AI 声铸">
          <span className="brand-mark" aria-hidden="true">
            <AudioLines size={23} strokeWidth={2.25} />
          </span>
          <span className="brand-copy">
            <strong>VoiceForge</strong>
            <small>声铸 / ON-DEVICE VOICE</small>
          </span>
        </a>

        <div className="header-actions">
          <span className={`engine-chip is-${status}`}>
            <span className="status-dot" aria-hidden="true" />
            本地引擎 · {statusLabel}
          </span>
          <button
            type="button"
            className="header-button"
            onClick={openHistory}
            aria-label={`打开生成记录，共 ${history.length} 条`}
          >
            <History size={16} aria-hidden="true" />
            <span className="button-label">记录</span>
            <span className="history-count">{history.length}</span>
          </button>
          <button
            type="button"
            className="header-button"
            onClick={openHelp}
            aria-label="打开使用说明"
          >
            <BookOpen size={16} aria-hidden="true" />
            <span className="button-label">使用说明</span>
          </button>
          <a
            className="github-button"
            href="https://github.com/WildBlue58/VoiceForge-AI"
            target="_blank"
            rel="noreferrer"
            aria-label="在 GitHub 查看 VoiceForge AI（新窗口）"
          >
            <Github size={18} aria-hidden="true" />
          </a>
        </div>
      </header>

      <main className="studio">
        <section className="studio-intro" aria-labelledby="page-title">
          <div>
            <h1 id="page-title">
              把文字，铸成
              <span>有温度的声音。</span>
            </h1>
            <p>
              写作、选音、试听都在同一条音轨上完成。模型在浏览器里运行，
              不上传你的脚本文本。
            </p>
          </div>
          <dl className="intro-specs">
            <div>
              <dt>运行位置</dt>
              <dd>浏览器端</dd>
            </div>
            <div>
              <dt>导出格式</dt>
              <dd>WAV · 16 kHz</dd>
            </div>
            <div>
              <dt>脚本上限</dt>
              <dd>{MAX_SCRIPT_LENGTH} 字符</dd>
            </div>
          </dl>
        </section>

        <div className="studio-grid" id="workbench">
          <div className="studio-column">
            <AudioPlayer
              audioUrl={activeAudioUrl}
              playToken={playToken}
              sourceLabel={activeSourceLabel}
              sourceDetail={activeSourceDetail}
              previewSeed={previewSeed}
              playDisabled={generating}
            />

            <form
              className="compose-panel"
              onSubmit={handleGenerate}
              aria-label="脚本与语音合成"
              noValidate
            >
              <TextInputSection
                text={text}
                onChange={handleTextChange}
                onKeyDown={handleScriptKeyDown}
                onBlur={() => setScriptTouched(true)}
                disabled={generating}
                maxLength={MAX_SCRIPT_LENGTH}
                error={scriptError}
                onFillExample={() => handleTextChange(SAMPLE_TEXT)}
                onClear={() => handleTextChange("")}
                inputRef={textareaRef}
              />

              <div className="compose-footer">
                <div className="selection-summary">
                  <span className="voice-monogram compact" aria-hidden="true">
                    <span>{activeSpeaker.code}</span>
                    <i />
                  </span>
                  <div>
                    <span>当前音色</span>
                    <strong>{activeSpeaker.name}</strong>
                  </div>
                  <span className="selection-meta">{activeSpeaker.region}</span>
                </div>

                <GenerateButton
                  disabled={generating}
                  isTextValid={validation.isValid}
                  isGenerating={generating}
                  status={status}
                />
              </div>
              {generating && (
                <p className="compose-status" role="status">
                  <span className="wave-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  SpeechT5 正在本机合成语音，完成后会自动出现在音轨中。
                </p>
              )}
            </form>
          </div>

          <aside className="studio-sidebar" aria-label="模型与音色">
            <ModelStatus
              status={status}
              progressItems={progressItems}
              onRetry={handleRetry}
            />
            <SpeakerSelector
              value={selectedSpeaker}
              onChange={setSelectedSpeaker}
              disabled={generating}
              onPreview={handlePreview}
              activePreviewId={activePreview?.preset.id}
              previewDisabled={false}
              showOutputAction={Boolean(activePreview && output)}
              onShowOutput={() => {
                setPreview(null);
                setPlayToken((value) => value + 1);
              }}
            />
          </aside>
        </div>
      </main>

      <footer className="site-footer">
        <div className="footer-brand">
          <Cpu size={14} aria-hidden="true" />
          <span>VoiceForge AI · 本地语音铸造工坊</span>
        </div>
        <div className="footer-links">
          <a
            href="https://huggingface.co/docs/transformers.js"
            target="_blank"
            rel="noreferrer"
          >
            Transformers.js
            <ExternalLink size={12} aria-hidden="true" />
          </a>
          <span aria-hidden="true">/</span>
          <span>SpeechT5</span>
          <span aria-hidden="true">/</span>
          <span>WASM 推理</span>
        </div>
      </footer>

      <dialog
        ref={historyDialogRef}
        className="studio-dialog"
        aria-labelledby="history-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="dialog-header">
          <div>
            <h2 id="history-title">本页生成记录</h2>
            <p>仅保存在当前页面，刷新后清空。</p>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={() => historyDialogRef.current?.close()}
            aria-label="关闭生成记录"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {history.length ? (
          <ol className="history-list">
            {history.map((entry, index) => (
              <li key={entry.id}>
                <span className="history-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p>{entry.text}</p>
                  <span>
                    {entry.presetName} · {entry.length} 字符 · {entry.time}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="dialog-empty">
            <AudioLines size={26} aria-hidden="true" />
            <strong>还没有合成记录</strong>
            <p>完成一次语音生成后，脚本摘要和所用音色会列在这里。</p>
          </div>
        )}
      </dialog>

      <dialog
        ref={helpDialogRef}
        className="studio-dialog"
        aria-labelledby="help-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="dialog-header">
          <div>
            <h2 id="help-title">工作台使用说明</h2>
            <p>所有操作都可以用键盘或触摸完成。</p>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={() => helpDialogRef.current?.close()}
            aria-label="关闭使用说明"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="help-grid">
          <section>
            <span className="help-step">01</span>
            <h3>先写脚本</h3>
            <p>
              英语预设以英语音素工作。脚本最多 1000 字符；可用
              <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd> 提交。
            </p>
          </section>
          <section>
            <span className="help-step">02</span>
            <h3>对比音色</h3>
            <p>
              点左键选择生成音色，点耳机图标试听固定短句。试听不会改变当前选择。
            </p>
          </section>
          <section>
            <span className="help-step">03</span>
            <h3>本机合成</h3>
            <p>
              首次使用需要联网下载模型和所选音色。下载期间可以继续写稿，弹窗或刷新不会上传文本。
            </p>
          </section>
          <section>
            <span className="help-step">04</span>
            <h3>编辑与导出</h3>
            <p>
              生成后可在音轨上拖动定位、切换 0.75–1.5 倍速，并下载 16 kHz WAV。
            </p>
          </section>
        </div>
      </dialog>
    </div>
  );
}

export default App;
