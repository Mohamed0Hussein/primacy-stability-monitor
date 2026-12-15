import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  variant?: 'app' | 'route';
  resetKey?: unknown;
  onError?: (error: Error, componentStack: string) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

const buttonStyle = { padding: '0.5rem 1rem', cursor: 'pointer', margin: '0 0.25rem' };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught error:', error, info.componentStack);
    this.props.onError?.(error, info.componentStack ?? '');
  }

  componentDidUpdate(prev: Props) {
    if (this.state.hasError && prev.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  private reset = () => this.setState({ hasError: false, error: null });

  render() {
    if (!this.state.hasError) return this.props.children;
    const isRoute = this.props.variant === 'route';
    return (
      <div style={{ padding: '2rem', textAlign: 'center', fontFamily: 'sans-serif' }}>
        <h2>{isRoute ? 'This page ran into a problem.' : 'Something went wrong.'}</h2>
        <p style={{ color: '#666', marginBottom: '1rem' }}>
          {this.state.error?.message ?? 'An unexpected error occurred.'}
        </p>
        <button onClick={this.reset} style={buttonStyle}>Try again</button>
        {isRoute ? (
          <button
            onClick={() => { window.location.hash = '#/dashboard'; }}
            style={buttonStyle}
          >
            Back to dashboard
          </button>
        ) : (
          <button onClick={() => window.location.reload()} style={buttonStyle}>Reload app</button>
        )}
      </div>
    );
  }
}
