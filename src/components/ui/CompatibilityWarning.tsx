import { AudioLines, RefreshCw, TriangleAlert } from "lucide-react";

interface CompatibilityWarningProps {
  missingFeatures: string[];
}

const CompatibilityWarning = ({
  missingFeatures,
}: CompatibilityWarningProps) => {
  return (
    <main
      className="recovery-screen"
      role="alert"
      aria-labelledby="compat-title"
    >
      <section className="recovery-card">
        <div className="recovery-brand">
          <span className="brand-mark" aria-hidden="true">
            <AudioLines size={22} />
          </span>
          <span>VoiceForge</span>
        </div>
        <div className="recovery-icon is-amber" aria-hidden="true">
          <TriangleAlert size={25} />
        </div>
        <h1 id="compat-title">此浏览器缺少本地推理能力</h1>
        <p>语音合成需要以下浏览器功能。启用后刷新即可进入工作台。</p>
        <ul className="recovery-list">
          {missingFeatures.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
        <button
          type="button"
          className="retry-button"
          onClick={() => window.location.reload()}
        >
          <RefreshCw size={15} aria-hidden="true" />
          刷新后重试
        </button>
        <p className="recovery-hint">
          建议使用当前版本的 Chrome、Edge 或 Firefox。
        </p>
      </section>
    </main>
  );
};

export default CompatibilityWarning;
