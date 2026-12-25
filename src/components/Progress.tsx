import PropTypes from "prop-types";

const MODEL_PART_NAMES: Array<[RegExp, string, string]> = [
  [/encoder/i, "编码器", "Encoder"],
  [/decoder/i, "解码器", "Decoder"],
  [/vocoder|hifigan|model_quantized/i, "声码器", "HiFi-GAN"],
  [/tokenizer/i, "词元器", "Tokenizer"],
  [/config\.json/i, "配置", "Config"],
];

function describeModelFile(file = "") {
  const matched = MODEL_PART_NAMES.find(([pattern]) => pattern.test(file));
  const filename = file.split("/").pop() || file;
  return {
    label: matched ? matched[1] : filename,
    technical: matched ? matched[2] : filename,
    filename,
  };
}

/**
 * 用原生 progress 呈现确定的模型下载进度。
 */
const Progress = ({ text, percentage }) => {
  const hasValue =
    typeof percentage === "number" && Number.isFinite(percentage);
  const value = hasValue ? Math.min(100, Math.max(0, percentage)) : 0;
  const detail = describeModelFile(text);

  return (
    <div className="model-file-row">
      <div className="model-file-label">
        <span>
          <strong>{detail.label}</strong>
          <small>{detail.technical}</small>
        </span>
        <output>{hasValue ? `${Math.round(value)}%` : "准备中"}</output>
      </div>
      <progress
        max="100"
        value={hasValue ? value : undefined}
        aria-label={
          hasValue
            ? `${detail.label}下载进度 ${Math.round(value)}%`
            : `${detail.label}正在准备下载`
        }
      />
    </div>
  );
};

Progress.propTypes = {
  text: PropTypes.string.isRequired,
  percentage: PropTypes.number,
};

Progress.defaultProps = {
  percentage: undefined,
};

export default Progress;
