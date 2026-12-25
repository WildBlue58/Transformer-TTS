import { AudioLines, Check, Headphones, Loader2, Volume2 } from "lucide-react";
import PropTypes from "prop-types";
import { VOICE_PRESETS } from "../constants";

/**
 * 音色架。单选决定生成音色，独立试听不会改变所选音色。
 */
const SpeakerSelector = ({
  value,
  onChange,
  disabled,
  onPreview,
  previewLoadingId,
  activePreviewId,
  previewDisabled,
  previewError,
  showOutputAction,
  onShowOutput,
}) => {
  return (
    <section className="voice-panel" aria-labelledby="voices-title">
      <div className="panel-heading voice-heading">
        <div className="panel-title-group">
          <span className="panel-index" aria-hidden="true">
            V
          </span>
          <div>
            <h2 id="voices-title">音色架</h2>
            <p>CMU Arctic · 英语预设</p>
          </div>
        </div>
        <span className="count-chip">{VOICE_PRESETS.length} voices</span>
      </div>

      <fieldset className="voice-picker" disabled={disabled}>
        <legend className="visually-hidden">选择用于生成的音色</legend>
        <div className="voice-list">
          {VOICE_PRESETS.map((preset, index) => {
            const selected = value === preset.id;
            const previewing = activePreviewId === preset.id;
            const loadingPreview = previewLoadingId === preset.id;
            return (
              <div
                className={`voice-card ${selected ? "is-selected" : ""}`}
                key={preset.id}
                style={{ "--voice-accent": preset.accent }}
              >
                <label
                  className="voice-choice"
                  htmlFor={`voice-${preset.code}`}
                >
                  <input
                    id={`voice-${preset.code}`}
                    type="radio"
                    name="voice"
                    value={preset.id}
                    checked={selected}
                    onChange={() => onChange(preset.id)}
                  />
                  <span className="voice-radio-mark" aria-hidden="true">
                    {selected && <Check size={12} strokeWidth={3} />}
                  </span>
                  <span className="voice-monogram" aria-hidden="true">
                    <span>{preset.code}</span>
                    <i />
                  </span>
                  <span className="voice-copy">
                    <strong>{preset.name}</strong>
                    <span>
                      {preset.region}
                      <i aria-hidden="true">·</i>
                      {preset.tone}
                    </span>
                  </span>
                  <span className="voice-number" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </label>
                <button
                  type="button"
                  className={`preview-button ${previewing ? "is-active" : ""}`}
                  onClick={() => onPreview(preset)}
                  disabled={previewDisabled || loadingPreview}
                  aria-label={
                    loadingPreview
                      ? `正在生成 ${preset.name} 的试听`
                      : previewing
                        ? `再次播放 ${preset.name} 的试听`
                        : `试听 ${preset.name}`
                  }
                  aria-pressed={previewing}
                  title={
                    previewDisabled
                      ? "模型载入后可试听"
                      : `用当前脚本形式试听 ${preset.name}`
                  }
                >
                  {loadingPreview ? (
                    <Loader2 size={16} className="spin" aria-hidden="true" />
                  ) : previewing ? (
                    <Headphones size={16} aria-hidden="true" />
                  ) : (
                    <Volume2 size={16} aria-hidden="true" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </fieldset>
      {showOutputAction && (
        <div className="voice-output-return">
          <button
            type="button"
            className="return-output-button"
            onClick={onShowOutput}
          >
            <AudioLines size={15} aria-hidden="true" />
            返回本次合成结果
          </button>
        </div>
      )}
      {previewError && (
        <p className="voice-preview-note is-error" role="status">
          {previewError}
        </p>
      )}
      <p className="voice-preview-note">
        试听使用固定短句；选择音色后再点主按钮生成你的脚本。
      </p>
    </section>
  );
};

SpeakerSelector.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  onPreview: PropTypes.func.isRequired,
  previewLoadingId: PropTypes.string,
  activePreviewId: PropTypes.string,
  previewDisabled: PropTypes.bool,
  previewError: PropTypes.string,
  showOutputAction: PropTypes.bool,
  onShowOutput: PropTypes.func.isRequired,
};

SpeakerSelector.defaultProps = {
  disabled: false,
  previewLoadingId: null,
  activePreviewId: null,
  previewDisabled: false,
  previewError: "",
  showOutputAction: false,
};

export default SpeakerSelector;
