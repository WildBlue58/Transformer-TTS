import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, AudioLines, RefreshCw } from "lucide-react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("错误边界捕获到错误:", error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => window.location.reload();

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main
        className="recovery-screen"
        role="alert"
        aria-labelledby="error-title"
      >
        <section className="recovery-card">
          <div className="recovery-brand">
            <span className="brand-mark" aria-hidden="true">
              <AudioLines size={22} />
            </span>
            <span>VoiceForge</span>
          </div>
          <div className="recovery-icon is-coral" aria-hidden="true">
            <AlertTriangle size={25} />
          </div>
          <h1 id="error-title">工作台意外中断</h1>
          <p>
            浏览器端界面遇到了意外错误。你的脚本文本没有被上传，
            刷新后可以重新载入工作台。
          </p>
          {import.meta.env.DEV && this.state.error && (
            <pre className="recovery-detail" tabIndex={0}>
              <code>
                {this.state.error.toString()}
                {"\n"}
                {this.state.errorInfo?.componentStack}
              </code>
            </pre>
          )}
          <button
            type="button"
            className="retry-button"
            onClick={this.handleReset}
          >
            <RefreshCw size={15} aria-hidden="true" />
            刷新并恢复工作台
          </button>
          <p className="recovery-hint">
            若问题持续，请更新浏览器或清除本站缓存。
          </p>
        </section>
      </main>
    );
  }
}

export default ErrorBoundary;
