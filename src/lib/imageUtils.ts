export interface NormalizedCrop {
  x: number; // 0..1 relative to rotated canvas width
  y: number; // 0..1 relative to rotated canvas height
  w: number; // 0..1
  h: number; // 0..1
}

export async function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = url;
  });
}

function getOutputMime(originalType: string): 'image/jpeg' | 'image/png' | 'image/webp' {
  const lower = originalType.toLowerCase();
  if (lower === 'image/png') return 'image/png';
  if (lower === 'image/webp') return 'image/webp';
  return 'image/jpeg';
}

function getExtensionForMime(mime: string): string {
  if (mime === 'image/png') return 'png';
  if (mime === 'image/webp') return 'webp';
  return 'jpg';
}

export async function createThumbnailDataUrl(
  file: File,
  maxDimension = 160,
  quality = 0.65
): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageFromUrl(objectUrl);
    const scale = Math.min(
      1,
      maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1)
    );
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not create canvas context');
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function renderRotatedAndCroppedFile(
  sourceFile: File,
  rotationDeg: number,
  crop: NormalizedCrop
): Promise<File> {
  const objectUrl = URL.createObjectURL(sourceFile);
  try {
    const img = await loadImageFromUrl(objectUrl);
    const normalizedRotation = ((rotationDeg % 360) + 360) % 360;
    const isQuarterTurn = normalizedRotation === 90 || normalizedRotation === 270;

    const rotWidth = isQuarterTurn ? img.naturalHeight : img.naturalWidth;
    const rotHeight = isQuarterTurn ? img.naturalWidth : img.naturalHeight;

    // Step 1: draw rotated image onto an offscreen canvas
    const rotCanvas = document.createElement('canvas');
    rotCanvas.width = rotWidth;
    rotCanvas.height = rotHeight;
    const rotCtx = rotCanvas.getContext('2d');
    if (!rotCtx) {
      throw new Error('Could not create rotation canvas context');
    }

    rotCtx.save();
    rotCtx.translate(rotWidth / 2, rotHeight / 2);
    rotCtx.rotate((normalizedRotation * Math.PI) / 180);
    rotCtx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    rotCtx.restore();

    // Step 2: extract cropped region
    const sx = Math.max(0, Math.min(rotWidth - 1, Math.round(crop.x * rotWidth)));
    const sy = Math.max(0, Math.min(rotHeight - 1, Math.round(crop.y * rotHeight)));
    const sw = Math.max(1, Math.min(rotWidth - sx, Math.round(crop.w * rotWidth)));
    const sh = Math.max(1, Math.min(rotHeight - sy, Math.round(crop.h * rotHeight)));

    // Keep output safely within practical dimensions while preserving crisp quality
    const MAX_DIM = 2400;
    const scale = Math.min(1, MAX_DIM / Math.max(sw, sh));
    const outW = Math.max(1, Math.round(sw * scale));
    const outH = Math.max(1, Math.round(sh * scale));

    const outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) {
      throw new Error('Could not create output canvas context');
    }

    const mime = getOutputMime(sourceFile.type);
    if (mime === 'image/jpeg') {
      outCtx.fillStyle = '#ffffff';
      outCtx.fillRect(0, 0, outW, outH);
    }

    outCtx.drawImage(rotCanvas, sx, sy, sw, sh, 0, 0, outW, outH);

    const blob = await new Promise<Blob>((resolve, reject) => {
      outCanvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error('Canvas export failed'));
        },
        mime,
        mime === 'image/png' ? undefined : 0.92
      );
    });

    const baseName = sourceFile.name.replace(/\.[^.]+$/, '') || 'animal-photo';
    const ext = getExtensionForMime(mime);
    const editedName = `${baseName}.${ext}`;

    return new File([blob], editedName, {
      type: mime,
      lastModified: Date.now(),
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
