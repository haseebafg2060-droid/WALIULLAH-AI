import {AlertCircle, RefreshCw, X} from 'lucide-react';

interface ErrorBannerProps {
  message: string;
  onDismiss: () => void;
  onRetry?: () => void;
  retryLabel: string;
  closeLabel: string;
}

export function ErrorBanner({
  message,
  onDismiss,
  onRetry,
  retryLabel,
  closeLabel,
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="mx-auto mb-3 flex max-w-3xl items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-200 animate-gentle-fade"
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
        <p className="leading-relaxed">{message}</p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-800 hover:bg-red-100 dark:text-red-100 dark:hover:bg-red-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{retryLabel}</span>
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label={closeLabel}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-red-700 hover:bg-red-100 dark:text-red-200 dark:hover:bg-red-500/20 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
