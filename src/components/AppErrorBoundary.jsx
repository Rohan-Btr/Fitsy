import React from 'react';

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unknown runtime error',
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Fitsy runtime error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex items-center justify-center px-6 py-16">
          <div className="max-w-lg w-full bg-[var(--bg-elevated)] border border-[var(--line)] p-8 md:p-10 space-y-5">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--status-err)]">
              Application Recovery
            </span>
            <h1 className="font-editorial text-3xl md:text-4xl font-normal tracking-tight">
              Something interrupted rendering.
            </h1>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed border-l-2 border-[var(--line-strong)] pl-4 font-mono">
              {this.state.errorMessage}
            </p>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Reload the current view or return to the storefront to continue browsing.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href="/"
                className="inline-flex items-center justify-center min-h-[44px] px-6 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
              >
                Return to Storefront
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
