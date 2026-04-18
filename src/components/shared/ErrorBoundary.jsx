import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen grid-bg flex items-center justify-center">
          <div className="glass-card p-10 max-w-lg text-center">
            <div className="text-6xl mb-4">⚕️</div>
            <h1 className="gradient-text text-2xl font-bold mb-3">System Error</h1>
            <p className="text-muted text-sm mb-6">{this.state.error?.message}</p>
            <button className="btn-primary" onClick={() => window.location.href = '/'}>
              Return to Dashboard
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
