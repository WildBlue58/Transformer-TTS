import {
  Check,
  Cpu,
  RefreshCw,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import PropTypes from "prop-types";
import Progress from "./Progress";

/**
 * 模型状态面板。下载期间保留完整工作台，只把进度放进信息卡。
 */
const ModelStatus = ({ status, progressItems, onRetry }) => {
  const weights = progressItems.filter((item) =>
    /\.onnx$/i.test(item.file || "")
  );
  const visibleItems = weights.length ? weights : progressItems.slice(0, 3);
  const aggregateReady =
    weights.length > 0 &&
    weights.every(
      (item) =>
        typeof item.progress === "number" && Number.isFinite(item.progress)
    );
  const aggregate = aggregateReady
    ? weights.reduce((sum, item) => sum + item.progress, 0) / weights.length
    : undefined;

  return (
    <section
      className={`model-status is-${status}`}
      aria-labelledby="model-status-title"
    >
      <div className="model-topline">
        <span className="model-engine">
          <Cpu size={15} aria-hidden="true" />
          本地推理 · SpeechT5
        </span>
        <span className="model-format">ONNX / WASM</span>
      </div>

      <div className="model-status-main">
        <span className="model-state-icon" aria-hidden="true">
          {status === "ready" ? (
            <ShieldCheck size={21} />
          ) : status === "error" ? (
            <TriangleAlert size={21} />
          ) : (
            <span className="model-pulse" />
          )}
        </span>
        <div>
          <h2 id="model-status-title">
            {status === "ready"
              ? "模型已就绪"
              : status === "error"
                ? "模型加载中断"
                : "正在装载模型"}
          </h2>
          <p>
            {status === "ready"
              ? "可离线使用。推理只在当前浏览器内进行。"
              : status === "error"
                ? "请检查网络，或重新加载模型后再试。"
                : "首次需要下载模型，已在缓存后可直接离线使用。"}
          </p>
        </div>
      </div>

      {status === "loading" && (
        <div className="model-loading-detail">
          <div className="model-aggregate">
            <span>权重准备</span>
            <strong>
              {aggregateReady ? `${Math.round(aggregate)}%` : "准备中"}
            </strong>
          </div>
          <progress
            max="100"
            value={aggregate}
            aria-label={
              aggregateReady ? "模型权重下载进度" : "正在准备模型权重"
            }
          />
          <div className="model-file-list">
            {visibleItems.slice(0, 3).map((item) => (
              <Progress
                key={`${item.name}/${item.file}`}
                text={item.file || item.name}
                percentage={item.progress}
              />
            ))}
            {!visibleItems.length && (
              <div className="model-file-skeleton" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            )}
          </div>
          <p className="model-footnote">
            下载时仍可编辑脚本和试听音色；生成需等待模型就绪。
          </p>
        </div>
      )}

      {status === "ready" && (
        <div className="model-ready-parts" aria-label="已加载的模型组件">
          {["编码器", "解码器", "声码器"].map((item) => (
            <span key={item}>
              <Check size={12} strokeWidth={3} aria-hidden="true" />
              {item}
            </span>
          ))}
        </div>
      )}

      {status === "error" && (
        <button type="button" className="retry-button" onClick={onRetry}>
          <RefreshCw size={15} aria-hidden="true" />
          重新加载模型
        </button>
      )}
    </section>
  );
};

ModelStatus.propTypes = {
  status: PropTypes.oneOf(["loading", "ready", "error"]).isRequired,
  progressItems: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      file: PropTypes.string,
      progress: PropTypes.number,
    })
  ),
  onRetry: PropTypes.func.isRequired,
};

ModelStatus.defaultProps = {
  progressItems: [],
};

export default ModelStatus;
