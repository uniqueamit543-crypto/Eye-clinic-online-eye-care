import React, { Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class RootErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('EyeClinic captured render error:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetState = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch {
      // ignore
    }
    window.location.href = window.location.pathname;
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center mx-auto mb-5 text-2xl font-bold">
              👁️
            </div>
            <h1 className="text-2xl font-bold text-white mb-2 font-heading">EyeClinic Portal Notice</h1>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              A temporary display glitch occurred while loading view assets. Click below to refresh or restore standard clinic settings.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={this.handleReload}
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs transition cursor-pointer"
              >
                Reload Clinic Application
              </button>
              <button
                onClick={this.handleResetState}
                className="w-full py-2.5 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 font-semibold text-xs transition cursor-pointer"
              >
                Reset Local Cache & Reopen
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const rootElement = document.getElementById('root');

const renderBootFallback = (message: string) => {
  if (!rootElement || rootElement.childElementCount > 0) return;
  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#f8fafc;color:#0f172a;font-family:system-ui,sans-serif;';
  const card = document.createElement('div');
  card.style.cssText = 'max-width:440px;width:100%;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;text-align:center;';
  const title = document.createElement('h1');
  title.style.cssText = 'font-size:18px;font-weight:700;margin:0 0 8px;';
  title.textContent = 'EyeClinic failed to load';
  const desc = document.createElement('p');
  desc.style.cssText = 'font-size:13px;color:#475569;margin:0 0 16px;word-break:break-word;';
  desc.textContent = message;
  const btn = document.createElement('button');
  btn.style.cssText = 'padding:8px 16px;border-radius:6px;border:none;background:#0f766e;color:#fff;font-size:13px;font-weight:600;cursor:pointer;';
  btn.textContent = 'Reload Page';
  btn.onclick = () => window.location.reload();
  card.append(title, desc, btn);
  wrapper.append(card);
  rootElement.append(wrapper);
};

window.addEventListener('error', event => {
  if (rootElement && rootElement.childElementCount === 0) {
    renderBootFallback(event.message || 'Unexpected startup error.');
  }
});

window.addEventListener('unhandledrejection', event => {
  if (rootElement && rootElement.childElementCount === 0) {
    const reason = event.reason instanceof Error ? event.reason.message : String(event.reason || 'Startup promise rejected.');
    renderBootFallback(reason);
  }
});

if (rootElement) {
  try {
    createRoot(rootElement).render(
      <RootErrorBoundary>
        <App />
      </RootErrorBoundary>
    );
  } catch (err) {
    renderBootFallback(err instanceof Error ? err.message : String(err));
  }
}
