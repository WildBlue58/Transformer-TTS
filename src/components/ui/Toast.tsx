import { useEffect } from "react";
import PropTypes from "prop-types";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

/**
 * 简短操作反馈。错误消息保留到用户关闭，普通消息自动收起。
 */
const Toast = ({ type = "info", message, duration = 3600, onClose }) => {
  useEffect(() => {
    if (!duration || duration <= 0 || !onClose) return undefined;
    const timer = window.setTimeout(onClose, duration);
    return () => window.clearTimeout(timer);
  }, [duration, onClose]);

  const icons = {
    success: CheckCircle2,
    error: AlertCircle,
    info: Info,
  };
  const Icon = icons[type] || Info;

  return (
    <div
      className={`toast toast-${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      <span className="toast-icon" aria-hidden="true">
        <Icon size={18} />
      </span>
      <p>{message}</p>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="关闭通知">
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

Toast.propTypes = {
  type: PropTypes.oneOf(["success", "error", "info"]),
  message: PropTypes.string.isRequired,
  duration: PropTypes.number,
  onClose: PropTypes.func,
};

Toast.defaultProps = {
  type: "info",
  duration: 3600,
  onClose: undefined,
};

export default Toast;
