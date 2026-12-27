import { useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  ClipboardPaste,
  Crop,
  ImagePlus,
  Trash2,
  Upload,
} from 'lucide-react';
import { formatFileSize } from '../lib/format';
import type { Translations } from '../lib/i18n';

interface UploadZoneProps {
  file: File | null;
  previewUrl: string | null;
  validationError: string | null;
  disabled: boolean;
  cameraSupported: boolean;
  t: Translations['upload'];
  onFileSelected: (file: File) => void;
  onRemoveFile: () => void;
  onOpenCamera: () => void;
  onOpenEditor: () => void;
  onClearValidationError: () => void;
}

export function UploadZone({
  file,
  previewUrl,
  validationError,
  disabled,
  cameraSupported,
  t,
  onFileSelected,
  onRemoveFile,
  onOpenCamera,
  onOpenEditor,
  onClearValidationError,
}: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const openFilePicker = () => {
    if (disabled) return;
    onClearValidationError();
    inputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      onFileSelected(selected);
    }
    e.target.value = '';
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled && !isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      onFileSelected(droppedFile);
    }
  };

  const handleDropzoneKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openFilePicker();
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={handleInputChange}
        disabled={disabled}
        className="sr-only"
        aria-label={t.uploadAria}
      />

      {!file || !previewUrl ? (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-disabled={disabled}
          aria-label={t.uploadAria}
          onClick={openFilePicker}
          onKeyDown={handleDropzoneKeyDown}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={[
            'group relative flex min-h-[250px] sm:min-h-[270px] flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-7 text-center transition-all duration-200',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] dark:focus-visible:ring-[#6ec098] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#12201a]',
            disabled
              ? 'cursor-not-allowed opacity-60 border-[#c9dcd0] dark:border-[#2a4236] bg-[#f4f8f5] dark:bg-[#0f1c16]'
              : isDragging
                ? 'cursor-copy border-[#2d6a4f] dark:border-[#6ec098] bg-[#e2f2e8] dark:bg-[#193529] scale-[1.005]'
                : 'cursor-pointer border-[#bcd4c5] dark:border-[#2d4a3c] bg-[#f4f9f6] dark:bg-[#0f1d17] hover:border-[#2d6a4f] dark:hover:border-[#5eb089] hover:bg-[#eaf4ee] dark:hover:bg-[#14271f]',
          ].join(' ')}
        >
          <div
            className={[
              'mb-4 flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-200',
              isDragging
                ? 'bg-[#163d2c] text-[#f0f9f4] scale-105'
                : 'bg-[#dfefe6] text-[#1f513b] dark:bg-[#1c382c] dark:text-[#9cd5b6] group-hover:-translate-y-0.5',
            ].join(' ')}
            aria-hidden="true"
          >
            {isDragging ? (
              <Upload className="h-6 w-6" />
            ) : (
              <ImagePlus className="h-6 w-6" />
            )}
          </div>

          <p className="font-display text-lg font-semibold text-[#132920] dark:text-[#edf6f1]">
            {isDragging ? t.dropActive : t.dropPrompt}
          </p>

          <p className="mt-1.5 text-sm text-[#4a6558] dark:text-[#9cb5a8]">
            {t.or}{' '}
            <span className="font-semibold text-[#1b4d37] dark:text-[#86cfa7] underline decoration-[#86cfa7]/70 underline-offset-4 group-hover:decoration-current">
              {t.browse}
            </span>
          </p>

          {cameraSupported && (
            <button
              type="button"
              disabled={disabled}
              onClick={(e) => {
                e.stopPropagation();
                onClearValidationError();
                onOpenCamera();
              }}
              className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl bg-white dark:bg-[#162820] border border-[#c6dace] dark:border-[#2a4538] px-3.5 text-xs font-medium text-[#1b4332] dark:text-[#d5e9de] shadow-xs transition-colors hover:bg-[#e7f3ec] dark:hover:bg-[#1f382d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer whitespace-nowrap"
            >
              <Camera className="h-3.5 w-3.5 text-[#2d6a4f] dark:text-[#86cfa7]" aria-hidden="true" />
              <span>{t.takePhoto}</span>
            </button>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-[#546e61] dark:text-[#8aa698]">
            <span>{t.formatsHint}</span>
            <span aria-hidden="true">·</span>
            <span>{t.maxSizeHint}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
              {t.pasteHint}
            </span>
          </div>
        </div>
      ) : (
        <div
          className="animate-fade-up flex flex-col overflow-hidden rounded-2xl bg-[#f1f7f3] dark:bg-[#0e1b15]"
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="relative flex h-[230px] sm:h-[250px] w-full items-center justify-center bg-[#e5f0e9] dark:bg-[#10211a] p-3">
            <img
              src={previewUrl}
              alt={`Preview of ${file.name}`}
              className="max-h-full max-w-full rounded-xl object-contain"
            />
            {isDragging && !disabled && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#163d2c]/80 backdrop-blur-[2px] text-sm font-medium text-white">
                {t.dropToReplace}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p
                className="truncate text-sm font-medium text-[#132920] dark:text-[#ebf5ef]"
                title={file.name}
              >
                {file.name}
              </p>
              <p className="mt-0.5 text-xs text-[#4f6a5c] dark:text-[#96b0a2] font-mono tabular-nums">
                {formatFileSize(file.size)}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenEditor}
                disabled={disabled}
                aria-label={`${t.editImage}: ${file.name}`}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-white dark:bg-[#192c23] px-3 text-xs font-medium text-[#1b4332] dark:text-[#cce6d7] border border-[#c8dcd0] dark:border-[#2a4538] transition-colors hover:bg-[#e7f3ec] dark:hover:bg-[#223b30] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer whitespace-nowrap"
              >
                <Crop className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.editImage}</span>
              </button>

              <button
                type="button"
                onClick={onRemoveFile}
                disabled={disabled}
                aria-label={`${t.remove} ${file.name}`}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-white dark:bg-[#192c23] px-3 text-xs font-medium text-[#8b2c2c] dark:text-[#f29b9b] border border-[#e3d2d2] dark:border-[#492c2c] transition-colors hover:bg-[#fdf2f2] dark:hover:bg-[#2c1c1c] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a63a3a] cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.remove}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {validationError && (
        <div
          role="alert"
          className="animate-fade-up flex items-start gap-2.5 rounded-xl bg-[#fdf2f0] dark:bg-[#2b1715] px-3.5 py-2.5 text-sm text-[#8a2b22] dark:text-[#f5b4ac] border border-[#f2d0ca] dark:border-[#552d29]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}
    </div>
  );
}
