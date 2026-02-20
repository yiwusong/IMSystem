import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            backgroundColor: 'var(--bg-primary)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-body)',
            gap: 24,
            padding: 32,
          }}
        >
          <AlertTriangle size={64} color="var(--accent-red)" strokeWidth={1.5} />
          <h1 style={{ fontSize: 24, fontWeight: 600 }}>哎呀，出了点问题</h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 400, textAlign: 'center', fontSize: 14 }}>
            应用发生了一个意外错误。你可以尝试刷新页面。如果问题持续存在，请导出数据备份后清除浏览器缓存。
          </p>
          {this.state.error && (
            <pre
              style={{
                fontSize: 12,
                fontFamily: 'var(--font-code)',
                color: 'var(--accent-red)',
                backgroundColor: 'var(--bg-tertiary)',
                padding: '12px 16px',
                borderRadius: 'var(--radius-sm)',
                maxWidth: 500,
                overflow: 'auto',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
              }}
            >
              {this.state.error.message}
            </pre>
          )}
          <button
            onClick={this.handleReload}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 24px',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, var(--accent-blue), #0099cc)',
              color: '#fff',
              border: 'none',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <RefreshCw size={16} />
            刷新页面
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
