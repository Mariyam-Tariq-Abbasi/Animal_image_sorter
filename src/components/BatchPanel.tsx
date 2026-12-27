import { useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Clock,
  Crop,
  ImagePlus,
  Loader2,
  Play,
  RefreshCw,
  Square,
  Trash2,
} from 'lucide-react';
import { formatDuration, formatFileSize } from '../lib/format';
import type { Translations } from '../lib/i18n';
import type { BatchItem } from '../types';

export const MAX_BATCH_SIZE = 5;

interface BatchPanelProps {
  items: BatchItem[];
  isRunning: boolean;
  validationError: string | null;
  cameraSupported: boolean;
  t: Translations['batch'];
  tUpload: Translations['upload'];
  onAddFiles: (files: File[]) => void;
  onOpenCamera: () => void;
  onEditItem: (item: BatchItem) => void;
  onRemoveItem: (id: string) => void;
  onStartBatch: () => void;
  onStopBatch: () => void;
  onRetryFailed: () => void;
  onRetrySingle: (id: string) => void;
  onClearQueue: () => void;
  onClearValidationError: () => void;
}

export function BatchPanel({
  items,
  isRunning,
  validationError,
  cameraSupported,
  t,
  tUpload,
  onAddFiles,
  onOpenCamera,
  onEditItem,
  onRemoveItem,
  onStartBatch,
  onStopBatch,
  onRetryFailed,
  onRetrySingle,
  onClearQueue,
  onClearValidationError,
}: BatchPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const remaining = Math.max(0, MAX_BATCH_SIZE - items.length);
  const completedCount = items.filter(
    (item) => item.status === 'success' || item.status === 'error'
  ).length;
  const queuedCount = items.filter((item) => item.status === 'queued').length;
  const failedCount = items.filter((item) => item.status === 'error').length;
  const progressPct =
    items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (fileList && fileList.length > 0) {
      onAddFiles(Array.from(fileList));
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isRunning || remaining === 0) return;

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onAddFiles(files);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={handleFileChange}
        disabled={isRunning || remaining === 0}
        className="sr-only"
        aria-label={t.addImages}
      />

      {/* Drop / Add bar */}
      <div
        onDragEnter={(e) => {
          e.preventDefault();
          if (!isRunning && remaining > 0) setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!isRunning && remaining > 0 && !isDragging) setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsDragging(false);
          }
        }}
        onDrop={handleDrop}
        className={[
          'flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border-2 border-dashed px-4 py-4 transition-colors',
          isDragging
            ? 'border-[#2d6a4f] dark:border-[#6ec098] bg-[#e2f2e8] dark:bg-[#193529]'
            : 'border-[#c1d7c9] dark:border-[#2a4538] bg-[#f4f9f6] dark:bg-[#0f1d17]',
        ].join(' ')}
      >
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#132920] dark:text-[#edf6f1]">
            {t.limitNote(items.length, MAX_BATCH_SIZE)}
          </p>
          <p className="mt-0.5 text-xs text-[#4f6a5c] dark:text-[#96b0a2]">
            {t.dropHint(remaining, MAX_BATCH_SIZE)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={isRunning || remaining === 0}
            onClick={() => {
              onClearValidationError();
              inputRef.current?.click();
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white dark:bg-[#172921] border border-[#c7dbcf] dark:border-[#2b4639] px-3 text-xs font-medium text-[#1b3a2c] dark:text-[#e2f0e8] hover:bg-[#e8f3ec] dark:hover:bg-[#1f362c] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer whitespace-nowrap"
          >
            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.addImages}</span>
          </button>

          {cameraSupported && (
            <button
              type="button"
              disabled={isRunning || remaining === 0}
              onClick={() => {
                onClearValidationError();
                onOpenCamera();
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white dark:bg-[#172921] border border-[#c7dbcf] dark:border-[#2b4639] px-3 text-xs font-medium text-[#1b3a2c] dark:text-[#e2f0e8] hover:bg-[#e8f3ec] dark:hover:bg-[#1f362c] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer whitespace-nowrap"
            >
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tUpload.takePhoto}</span>
            </button>
          )}
        </div>
      </div>

      {validationError && (
        <div
          role="alert"
          className="animate-fade-up flex items-start gap-2.5 rounded-xl bg-[#fdf2f0] dark:bg-[#2b1715] px-3.5 py-2.5 text-sm text-[#8a2b22] dark:text-[#f5b4ac] border border-[#f2d0ca] dark:border-[#552d29]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Progress bar */}
      {items.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-[#4f695c] dark:text-[#96b0a2]">
            <span>{t.progressLabel(completedCount, items.length)}</span>
            <span className="font-mono tabular-nums">{progressPct}%</span>
          </div>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-[#e2efe7] dark:bg-[#193026]"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t.progressLabel(completedCount, items.length)}
          >
            <div
              className="h-full rounded-full bg-[#2d6a4f] dark:bg-[#52b788] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Item list */}
      {items.length === 0 ? (
        <div className="rounded-2xl bg-[#f3f8f5] dark:bg-[#0e1b15] px-6 py-10 text-center">
          <p className="font-display text-base font-semibold text-[#132920] dark:text-[#edf6f1]">
            {t.emptyTitle}
          </p>
          <p className="mt-1.5 text-xs sm:text-sm text-[#4f695c] dark:text-[#96b0a2]">
            {t.emptySubtitle}
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {items.map((item) => (
            <li
              key={item.id}
              className="animate-fade-up flex items-start gap-3.5 rounded-2xl bg-[#f4f9f6] dark:bg-[#0f1d17] p-3.5 border border-[#e0ece4] dark:border-[#1f352b]"
            >
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#e3efe7] dark:bg-[#193026]">
                <img
                  src={item.previewUrl}
                  alt={`Preview of ${item.file.name}`}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p
                    className="truncate text-sm font-medium text-[#132920] dark:text-[#edf6f1] max-w-[220px] sm:max-w-xs"
                    title={item.file.name}
                  >
                    {item.file.name}
                  </p>

                  <span
                    className={[
                      'inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap',
                      item.status === 'success'
                        ? 'text-[#1e6040] dark:text-[#7dd4a5]'
                        : item.status === 'error'
                          ? 'text-[#9b2f24] dark:text-[#f29f95]'
                          : item.status === 'analyzing'
                            ? 'text-[#b86a17] dark:text-[#e6a452]'
                            : 'text-[#556f62] dark:text-[#8ea99b]',
                    ].join(' ')}
                  >
                    {item.status === 'queued' && (
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {item.status === 'analyzing' && (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    )}
                    {item.status === 'success' && (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {item.status === 'error' && (
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{t.status[item.status]}</span>
                  </span>
                </div>

                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#546e61] dark:text-[#8ea99b] font-mono tabular-nums">
                  <span>{formatFileSize(item.file.size)}</span>
                  {typeof item.durationMs === 'number' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{formatDuration(item.durationMs)}</span>
                    </>
                  )}
                </div>

                {item.status === 'success' && item.answer && (
                  <p className="mt-1.5 text-sm font-medium text-[#11291f] dark:text-[#eaf5ef] break-words">
                    {item.answer}
                  </p>
                )}

                {item.status === 'error' && item.error && (
                  <p className="mt-1.5 text-xs text-[#8f2c22] dark:text-[#f2aba3] break-words">
                    {item.error.title}: {item.error.message}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {item.status === 'error' && !isRunning && (
                  <button
                    type="button"
                    onClick={() => onRetrySingle(item.id)}
                    aria-label={`${t.retryOne} ${item.file.name}`}
                    title={t.retryOne}
                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-white dark:bg-[#172921] border border-[#c7dbcf] dark:border-[#2a4538] px-2.5 text-xs font-medium text-[#1b3a2c] dark:text-[#dcece3] hover:bg-[#e8f3ec] dark:hover:bg-[#1f362c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">{t.retryOne}</span>
                  </button>
                )}

                {item.status !== 'analyzing' && !isRunning && (
                  <>
                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      aria-label={`${t.editTooltip} ${item.file.name}`}
                      title={t.editTooltip}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4f695c] dark:text-[#9cb5a8] hover:bg-[#e3efe8] dark:hover:bg-[#1d342a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer"
                    >
                      <Crop className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`${t.removeTooltip} ${item.file.name}`}
                      title={t.removeTooltip}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8b2c2c] dark:text-[#f29b9b] hover:bg-[#fdf2f2] dark:hover:bg-[#2c1c1c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a63a3a] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Action buttons */}
      {items.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {isRunning ? (
              <button
                type="button"
                onClick={onStopBatch}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#8f2d24] px-4 text-sm font-semibold text-white hover:bg-[#a6362c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a6362c] cursor-pointer whitespace-nowrap"
              >
                <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>{t.stop}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={queuedCount === 0}
                  onClick={onStartBatch}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#163d2c] dark:bg-[#2d6a4f] px-5 text-sm font-semibold text-white hover:bg-[#1f513b] dark:hover:bg-[#388060] disabled:bg-[#a6bdb0] dark:disabled:bg-[#233a30] disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer whitespace-nowrap"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>{t.analyzeAll}</span>
                </button>

                {failedCount > 0 && (
                  <button
                    type="button"
                    onClick={onRetryFailed}
                    className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#e4f2ea] dark:bg-[#1c362a] px-4 text-sm font-medium text-[#163d2c] dark:text-[#bce2cc] hover:bg-[#d5eade] dark:hover:bg-[#244636] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {t.retryFailed} ({failedCount})
                    </span>
                  </button>
                )}
              </>
            )}
          </div>

          {!isRunning && (
            <button
              type="button"
              onClick={onClearQueue}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-[#4f695c] dark:text-[#9cb5a8] hover:bg-[#e8f3ec] dark:hover:bg-[#1c3429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.clearQueue}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
