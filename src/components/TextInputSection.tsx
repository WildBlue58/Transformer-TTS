import { RotateCcw, Sparkles } from "lucide-react";
import PropTypes from "prop-types";

/**
 * 脚本编辑区。字数接近限制时提示，离开或提交后再显示错误。
 */
const TextInputSection = ({
  text,
  onChange,
  onKeyDown,
  onBlur,
  disabled,
  maxLength,
  error,
  onFillExample,
  onClear,
  inputRef,
}) => {
  const charCount = text.length;
  const isOverLimit = charCount > maxLength;
  const isNearLimit = charCount >= maxLength * 0.9 && !isOverLimit;
  const describedBy = error ? "script-help script-error" : "script-help";

  return (
    <div className="script-editor">
      <div className="editor-heading">
        <div className="field-label-group">
          <label htmlFor="script-input">脚本</label>
          <span className="field-meta">English · 旁白</span>
        </div>
        <div className="editor-actions">
          <button
            type="button"
            className="quiet-button"
            onClick={onFillExample}
          >
            <Sparkles size={14} aria-hidden="true" />
            填入示例
          </button>
          <button
            type="button"
            className="quiet-button"
            onClick={onClear}
            disabled={disabled || !text}
          >
            <RotateCcw size={14} aria-hidden="true" />
            清空
          </button>
        </div>
      </div>

      <div
        className={`textarea-shell ${error ? "has-error" : ""} ${
          isNearLimit ? "is-near-limit" : ""
        }`}
      >
        <textarea
          ref={inputRef}
          id="script-input"
          rows={5}
          value={text}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={onBlur}
          disabled={disabled}
          placeholder="Write or paste the words you want to hear…"
          spellCheck="true"
          autoCapitalize="sentences"
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          aria-required="true"
        />
        <div className="textarea-footer">
          <span id="script-help" className="editor-hint">
            SpeechT5 使用英语音素，建议输入英文。
          </span>
          <span
            className={`char-count ${isOverLimit ? "over" : ""} ${
              isNearLimit ? "near" : ""
            }`}
          >
            <strong>{charCount}</strong>
            <span>/ {maxLength}</span>
          </span>
        </div>
      </div>
      {error && (
        <p id="script-error" className="editor-error" role="alert">
          {error}
        </p>
      )}
      <div className="editor-shortcut">
        <span>
          <kbd>Ctrl</kbd>
          <span aria-hidden="true">/</span>
          <kbd>⌘</kbd> + <kbd>Enter</kbd> 生成
        </span>
        <span className="privacy-note">脚本仅留在本机</span>
      </div>
    </div>
  );
};

TextInputSection.propTypes = {
  text: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  onKeyDown: PropTypes.func.isRequired,
  onBlur: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  maxLength: PropTypes.number,
  error: PropTypes.string,
  onFillExample: PropTypes.func.isRequired,
  onClear: PropTypes.func.isRequired,
  inputRef: PropTypes.shape({ current: PropTypes.instanceOf(Element) }),
};

TextInputSection.defaultProps = {
  disabled: false,
  maxLength: 1000,
  error: "",
  inputRef: null,
};

export default TextInputSection;
