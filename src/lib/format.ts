export const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export type FileValidationResult =
  | { valid: true; file: File }
  | { valid: false; error: string };

export function validateImageFile(file: File): FileValidationResult {
  const hasValidMime = ALLOWED_MIME_TYPES.has(file.type.toLowerCase());
  const hasValidExtension = file.type === '' && ALLOWED_EXTENSIONS.test(file.name);

  if (!hasValidMime && !hasValidExtension) {
    return {
      valid: false,
      error: `"${file.name || 'This file'}" is not a supported format. Please choose a JPG, PNG, or WEBP image.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'The selected file appears to be empty. Please choose a valid image.',
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `"${file.name || 'This image'}" is ${formatFileSize(file.size)}, which exceeds the 10 MB limit. Please upload a smaller image.`,
    };
  }

  return { valid: true, file };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(mb < 10 ? 2 : 1)} MB`;
}

export function formatDuration(ms: number): string {
  if (ms < 1000) {
    return `${ms} ms`;
  }
  const seconds = ms / 1000;
  return `${seconds < 10 ? seconds.toFixed(1) : Math.round(seconds)} s`;
}

export function formatClockTime(timestamp: number): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function extractImageFromClipboard(
  items: DataTransferItemList | undefined
): File | null {
  if (!items) return null;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.kind === 'file' && item.type.startsWith('image/')) {
      const file = item.getAsFile();
      if (file) {
        return file;
      }
    }
  }
  return null;
}
