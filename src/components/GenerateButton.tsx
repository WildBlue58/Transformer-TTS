import { ArrowUpRight, AudioLines, Loader2 } from "lucide-react";
import PropTypes from "prop-types";

/**
 * 工作台唯一的主生成动作。输入无效时仍可提交，以显示修复提示。
 */
const GenerateButton = ({
  onClick,
  disabled,
  isTextValid,
  isGenerating,
  status,
}) => {
  const isUnavailable = disabled || status !== "ready";

  const label = isGenerating
    ? "正在合成…"
    : status === "ready"
      ? "生成语音"
      : status === "error"
        ? "模型未就绪"
        : "模型载入中";

  return (
    <button
      type="submit"
      onClick={onClick}
      className={`generate-button ${!isTextValid ? "needs-attention" : ""}`}
      disabled={isUnavailable}
    >
      <span className="generate-icon" aria-hidden="true">
        {isGenerating ? (
          <Loader2 size={21} className="spin" />
        ) : (
          <AudioLines size={21} />
        )}
      </span>
      <span className="generate-copy">
        <strong>{label}</strong>
        <span>
          {status === "ready"
            ? "输出 16 kHz WAV"
            : status === "error"
              ? "请重新加载模型"
              : "就绪后即可离线生成"}
        </span>
      </span>
      <span className="generate-arrow" aria-hidden="true">
        <ArrowUpRight size={19} />
      </span>
    </button>
  );
};

GenerateButton.propTypes = {
  onClick: PropTypes.func,
  disabled: PropTypes.bool,
  isTextValid: PropTypes.bool,
  isGenerating: PropTypes.bool,
  status: PropTypes.oneOf(["loading", "ready", "error"]),
};

GenerateButton.defaultProps = {
  onClick: undefined,
  disabled: false,
  isTextValid: true,
  isGenerating: false,
  status: "loading",
};

export default GenerateButton;
