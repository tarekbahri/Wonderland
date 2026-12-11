import { Component, type ErrorInfo, type ReactNode } from 'react';
import { getAppTheme, type AppThemeId } from '../theme/appTheme';
import {
  clearBrowserModuleCachesAndReload,
  isChunkLoadError,
} from '../utils/lazyWithRetry';

interface ChunkLoadBoundaryProps {
  children: ReactNode;
  appTheme?: AppThemeId;
  title?: string;
  onBack?: () => void;
  backLabel?: string;
  quietModalFallback?: boolean;
}

interface ChunkLoadBoundaryState {
  error: Error | null;
  retryKey: number;
}

export class ChunkLoadBoundary extends Component<
  ChunkLoadBoundaryProps,
  ChunkLoadBoundaryState
> {
  state: ChunkLoadBoundaryState = { error: null, retryKey: 0 };

  static getDerivedStateFromError(error: Error): Partial<ChunkLoadBoundaryState> {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Lazy boundary caught error:', error, info);
  }

  private handleRetry = () => {
    this.setState((prev) => ({ error: null, retryKey: prev.retryKey + 1 }));
  };

  render() {
    const { error, retryKey } = this.state;
    const {
      children,
      appTheme = 'cyber_cyan',
      title = 'CDBPRO Studio',
      onBack,
      backLabel = 'Back',
      quietModalFallback = false,
    } = this.props;

    if (!error) {
      return <div key={retryKey} className="contents">{children}</div>;
    }

    const theme = getAppTheme(appTheme);
    const borderColor = theme.isLight ? 'rgba(15, 23, 42, 0.14)' : 'rgba(255, 255, 255, 0.14)';
    const isChunk = isChunkLoadError(error);
    const message = isChunk
      ? 'A module failed to download (temporary connection drop or updated cache). Retry or reload to continue.'
      : error.message || 'An unexpected rendering error occurred.';

    if (quietModalFallback) {
      return (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4">
          <div
            className="max-w-sm w-full rounded-2xl border p-5 text-center space-y-3 shadow-2xl"
            style={{
              backgroundColor: theme.panelHex,
              borderColor,
              color: theme.isLight ? '#0f172a' : '#f8fafc',
            }}
          >
            <h3 className="font-display text-sm font-bold">{title}</h3>
            <p className="text-xs opacity-80 leading-relaxed">{message}</p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={this.handleRetry}
                className="px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: theme.accentHex,
                  color: theme.accentFgHex,
                }}
              >
                Retry
              </button>
              {onBack && (
                <button
                  type="button"
                  onClick={() => {
                    this.setState({ error: null });
                    onBack();
                  }}
                  className="px-4 py-2 rounded-lg border text-xs font-semibold cursor-pointer"
                  style={{ borderColor }}
                >
                  {backLabel}
                </button>
              )}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`min-h-screen w-full flex items-center justify-center p-6 ${
          theme.isLight ? 'bg-slate-50 text-slate-900' : 'bg-[#05080f] text-slate-100'
        }`}
      >
        <div
          className="max-w-md w-full rounded-2xl border p-6 text-center space-y-4 shadow-2xl"
          style={{
            backgroundColor: theme.panelHex,
            borderColor,
          }}
        >
          <h2 className="font-display text-base font-bold">{title}</h2>
          <p className="text-xs opacity-80 leading-relaxed">{message}</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={this.handleRetry}
              className="px-4 py-2 rounded-lg text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: theme.accentHex,
                color: theme.accentFgHex,
              }}
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => void clearBrowserModuleCachesAndReload()}
              className="px-4 py-2 rounded-lg border text-xs font-semibold cursor-pointer"
              style={{ borderColor }}
            >
              Reload App
            </button>
            {onBack && (
              <button
                type="button"
                onClick={() => {
                  this.setState({ error: null });
                  onBack();
                }}
                className="px-4 py-2 rounded-lg border text-xs font-semibold cursor-pointer"
                style={{ borderColor }}
              >
                {backLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
}
