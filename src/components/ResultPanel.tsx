import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bird,
  Check,
  Clock,
  Copy,
  FileWarning,
  Fish,
  Leaf,
  Loader2,
  PawPrint,
  RefreshCw,
  RotateCcw,
  ServerCrash,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { formatDuration } from '../lib/format';
import type { Translations } from '../lib/i18n';
import type { AnalysisState, ApiErrorKind } from '../types';

interface ResultPanelProps {
  state: AnalysisState;
  ttsSupported: boolean;
  isSpeakingResult: boolean;
  t: Translations['result'];
  tErrors: Translations['errors'];
  onRetry: () => void;
  onAnalyzeAnother: () => void;
  onToggleSpeak: (id: string, text: string) => void;
}

function getErrorIcon(kind: ApiErrorKind) {
  switch (kind) {
    case 'network':
      return WifiOff;
    case 'timeout':
      return Clock;
    case 'http':
      return ServerCrash;
    case 'invalid_json':
    case 'missing_answer':
      return FileWarning;
    default:
      return AlertTriangle;
  }
}

export function ResultPanel({
  state,
  ttsSupported,
  isSpeakingResult,
  t,
  tErrors,
  onRetry,
  onAnalyzeAnother,
  onToggleSpeak,
}: ResultPanelProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [state]);

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <section
      aria-label={t.resultLabel}
      aria-live="polite"
      className="flex h-full min-h-[340px] flex-col rounded-2xl bg-[#f3f8f5] dark:bg-[#0e1b15] p-6 sm:p-7"
    >
      {state.status === 'empty' && (
        <div className="flex flex-1 flex-col items-center justify-center text-center py-6">
          <div
            className="relative mb-6 flex h-32 w-44 items-center justify-center"
            aria-hidden="true"
          >
            <div className="absolute inset-x-4 bottom-2 h-24 rounded-[2rem] bg-[#e2f1e8] dark:bg-[#162d22]" />
            <div className="relative flex items-center justify-center">
              <div className="animate-gentle-float flex h-16 w-16 items-center justify-center rounded-2xl bg-[#163d2c] text-[#ebf7f0] dark:bg-[#255942] dark:text-[#e9f7ef] shadow-md">
                <PawPrint className="h-8 w-8" strokeWidth={1.9} />
              </div>
              <div className="absolute -left-11 -top-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white dark:bg-[#1a3127] text-[#2d6a4f] dark:text-[#96d4b3] shadow-sm">
                <Bird className="h-5 w-5" />
              </div>
              <div className="absolute -right-11 bottom-0 flex h-10 w-10 items-center justify-center rounded-xl bg-[#fbefd9] dark:bg-[#382b18] text-[#b86a17] dark:text-[#e6a452] shadow-sm">
                <Fish className="h-5 w-5" />
              </div>
              <div className="absolute -right-8 -top-6 flex h-7 w-7 items-center justify-center rounded-lg bg-[#d5ebde] dark:bg-[#1d3b2d] text-[#235740] dark:text-[#8ec9a9]">
                <Leaf className="h-3.5 w-3.5" />
              </div>
            </div>
          </div>

          <h2 className="font-display text-xl font-semibold text-[#132920] dark:text-[#ecf5f0]">
            {t.emptyTitle}
          </h2>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#4f695c] dark:text-[#9cb5a8]">
            {t.emptyBody}
          </p>
        </div>
      )}

      {state.status === 'loading' && (
        <div
          className="flex flex-1 flex-col justify-between gap-6 py-2"
          aria-busy="true"
        >
          <div className="flex items-center gap-3 text-[#1b4332] dark:text-[#a8dabf]">
            <Loader2 className="h-5 w-5 animate-spin shrink-0" aria-hidden="true" />
            <div>
              <p className="font-display text-lg font-semibold leading-tight">
                {t.analyzingTitle}
              </p>
              <p className="mt-0.5 text-xs text-[#546e61] dark:text-[#8ba89a]">
                {t.analyzingSubtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 shrink-0 rounded-2xl skeleton-shimmer" />
              <div className="flex-1 space-y-2.5">
                <div className="h-3.5 w-24 rounded-md skeleton-shimmer" />
                <div className="h-7 w-3/4 rounded-lg skeleton-shimmer" />
              </div>
            </div>
            <div className="space-y-2.5">
              <div className="h-4 w-full rounded-md skeleton-shimmer" />
              <div className="h-4 w-5/6 rounded-md skeleton-shimmer" />
              <div className="h-4 w-2/3 rounded-md skeleton-shimmer" />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <div className="h-10 w-28 rounded-xl skeleton-shimmer" />
            <div className="h-10 w-36 rounded-xl skeleton-shimmer" />
          </div>
        </div>
      )}

      {state.status === 'success' && (
        <div className="animate-fade-up flex flex-1 flex-col justify-between gap-6">
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-[#e2efe7] dark:bg-[#162d22]">
                <img
                  src={state.result.thumbnailUrl}
                  alt={`Thumbnail of ${state.result.fileName}`}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#4f6a5c] dark:text-[#98b3a5]">
                  <span className="font-semibold text-[#1f513b] dark:text-[#86cfa7]">
                    {t.resultLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatDuration(state.result.durationMs)}
                  </span>
                </div>
                <p
                  className="mt-0.5 truncate text-sm text-[#4a6558] dark:text-[#9cb5a8]"
                  title={state.result.fileName}
                >
                  {state.result.fileName}
                </p>
              </div>
            </div>

            {state.result.question && (
              <p className="text-sm text-[#4f6a5c] dark:text-[#9db7a9]">
                <span className="font-medium text-[#224434] dark:text-[#cbe2d6]">
                  {t.questionLabel}
                </span>{' '}
                {state.result.question}
              </p>
            )}

            <div className="pt-1">
              <p className="font-display text-2xl sm:text-[1.85rem] font-semibold leading-snug tracking-tight text-[#11261d] dark:text-[#f0f8f4] whitespace-pre-wrap break-words">
                {state.result.answer}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[#d8e6dd] dark:border-[#1f352b]">
            <button
              type="button"
              onClick={() => handleCopy(state.result.answer)}
              aria-label={copied ? t.copied : t.copy}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#c7dbcf] dark:border-[#2a4538] bg-white dark:bg-[#15251e] px-4 text-sm font-medium text-[#1b3a2c] dark:text-[#e2f0e8] transition-colors hover:bg-[#e8f3ec] dark:hover:bg-[#1d342a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] dark:focus-visible:ring-[#6ec098] cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check
                    className="h-4 w-4 text-[#236b49] dark:text-[#7ed3a5]"
                    aria-hidden="true"
                  />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>{t.copy}</span>
                </>
              )}
            </button>

            {ttsSupported && (
              <button
                type="button"
                onClick={() =>
                  onToggleSpeak(state.result.id, state.result.answer)
                }
                aria-label={isSpeakingResult ? t.stopReading : t.readAloud}
                aria-pressed={isSpeakingResult}
                className={[
                  'inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f]',
                  isSpeakingResult
                    ? 'border-[#b86a17] bg-[#fbefd9] text-[#9c560d] dark:border-[#e6a452] dark:bg-[#3a2a16] dark:text-[#f2be76]'
                    : 'border-[#c7dbcf] dark:border-[#2a4538] bg-white dark:bg-[#15251e] text-[#1b3a2c] dark:text-[#e2f0e8] hover:bg-[#e8f3ec] dark:hover:bg-[#1d342a]',
                ].join(' ')}
              >
                {isSpeakingResult ? (
                  <>
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                    <span>{t.stopReading}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                    <span>{t.readAloud}</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onAnalyzeAnother}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#e4f2ea] dark:bg-[#1c362a] px-4 text-sm font-medium text-[#163d2c] dark:text-[#bce2cc] transition-colors hover:bg-[#d5eade] dark:hover:bg-[#244636] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] dark:focus-visible:ring-[#6ec098] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t.analyzeAnother}</span>
            </button>
          </div>
        </div>
      )}

      {state.status === 'error' && (() => {
        const ErrorIcon = getErrorIcon(state.error.kind);
        const localized = tErrors[state.error.kind];
        const statusLabel = state.error.statusCode
          ? String(state.error.statusCode)
          : undefined;
        return (
          <div
            role="alert"
            className="animate-fade-up flex flex-1 flex-col items-center justify-center text-center py-6"
          >
            <div
              className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fbeae7] dark:bg-[#331b19] text-[#a33327] dark:text-[#f29f95]"
              aria-hidden="true"
            >
              <ErrorIcon className="h-7 w-7" strokeWidth={1.9} />
            </div>

            <h2 className="font-display text-xl font-semibold text-[#5b1d17] dark:text-[#fbd2cd]">
              {localized ? localized.title(statusLabel) : state.error.title}
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#6b4642] dark:text-[#d7b5b1]">
              {localized ? localized.message(statusLabel) : state.error.message}
            </p>

            <button
              type="button"
              onClick={onRetry}
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-[#163d2c] dark:bg-[#2d6a4f] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1f513b] dark:hover:bg-[#388060] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] dark:focus-visible:ring-[#6ec098] cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>{t.retry}</span>
            </button>
          </div>
        );
      })()}
    </section>
  );
}
