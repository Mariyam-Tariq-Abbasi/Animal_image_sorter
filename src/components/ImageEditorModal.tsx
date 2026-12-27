import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Crop,
  Loader2,
  RotateCcw,
  RotateCw,
  Undo2,
  X,
} from 'lucide-react';
import type { Translations } from '../lib/i18n';
import {
  loadImageFromUrl,
  renderRotatedAndCroppedFile,
  type NormalizedCrop,
} from '../lib/imageUtils';

type AspectOption = 'free' | '1:1' | '4:3' | '3:4' | '16:9';

interface ImageEditorModalProps {
  file: File | null;
  t: Translations['editor'];
  onApply: (editedFile: File) => void;
  onClose: () => void;
}

const FULL_CROP: NormalizedCrop = { x: 0, y: 0, w: 1, h: 1 };
const MIN_CROP_FRAC = 0.12;

type DragMode = 'move' | 'nw' | 'ne' | 'sw' | 'se';

interface DragState {
  mode: DragMode;
  startX: number;
  startY: number;
  startCrop: NormalizedCrop;
  rectWidth: number;
  rectHeight: number;
}

function getAspectValue(option: AspectOption): number | null {
  switch (option) {
    case '1:1':
      return 1;
    case '4:3':
      return 4 / 3;
    case '3:4':
      return 3 / 4;
    case '16:9':
      return 16 / 9;
    default:
      return null;
  }
}

function computeCenteredCrop(
  rotWidth: number,
  rotHeight: number,
  aspect: number | null
): NormalizedCrop {
  if (!aspect || rotWidth === 0 || rotHeight === 0) {
    return FULL_CROP;
  }

  const imageAspect = rotWidth / rotHeight;
  if (imageAspect > aspect) {
    const w = aspect / imageAspect;
    return { x: (1 - w) / 2, y: 0, w, h: 1 };
  }
  const h = imageAspect / aspect;
  return { x: 0, y: (1 - h) / 2, w: 1, h };
}

export function ImageEditorModal({
  file,
  t,
  onApply,
  onClose,
}: ImageEditorModalProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const [rotation, setRotation] = useState(0);
  const [crop, setCrop] = useState<NormalizedCrop>(FULL_CROP);
  const [aspect, setAspect] = useState<AspectOption>('free');
  const [imageDims, setImageDims] = useState({ w: 0, h: 0 });
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load source image once per file
  useEffect(() => {
    if (!file) {
      imageRef.current = null;
      return;
    }

    const url = URL.createObjectURL(file);
    let cancelled = false;

    setRotation(0);
    setCrop(FULL_CROP);
    setAspect('free');
    setError(null);

    loadImageFromUrl(url)
      .then((img) => {
        if (cancelled) return;
        imageRef.current = img;
        setImageDims({ w: img.naturalWidth, h: img.naturalHeight });
      })
      .catch(() => {
        if (!cancelled) {
          setError(t.saveError);
        }
      })
      .finally(() => {
        URL.revokeObjectURL(url);
      });

    return () => {
      cancelled = true;
    };
  }, [file, t.saveError]);

  const normalizedRotation = ((rotation % 360) + 360) % 360;
  const isQuarter = normalizedRotation === 90 || normalizedRotation === 270;
  const rotW = isQuarter ? imageDims.h : imageDims.w;
  const rotH = isQuarter ? imageDims.w : imageDims.h;

  // Draw rotated image on preview canvas whenever image or rotation changes
  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img || rotW === 0 || rotH === 0) return;

    const MAX_PREVIEW = 960;
    const scale = Math.min(1, MAX_PREVIEW / Math.max(rotW, rotH));
    canvas.width = Math.max(1, Math.round(rotW * scale));
    canvas.height = Math.max(1, Math.round(rotH * scale));

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((normalizedRotation * Math.PI) / 180);
    ctx.drawImage(
      img,
      (-img.naturalWidth * scale) / 2,
      (-img.naturalHeight * scale) / 2,
      img.naturalWidth * scale,
      img.naturalHeight * scale
    );
    ctx.restore();
  }, [normalizedRotation, rotW, rotH, imageDims]);

  useEffect(() => {
    if (!file) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isApplying) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [file, isApplying, onClose]);

  const handleRotate = (delta: number) => {
    const nextRot = rotation + delta;
    const norm = ((nextRot % 360) + 360) % 360;
    const quarter = norm === 90 || norm === 270;
    const nextW = quarter ? imageDims.h : imageDims.w;
    const nextH = quarter ? imageDims.w : imageDims.h;
    setRotation(nextRot);
    setCrop(computeCenteredCrop(nextW, nextH, getAspectValue(aspect)));
  };

  const handleAspectSelect = (nextAspect: AspectOption) => {
    setAspect(nextAspect);
    setCrop(computeCenteredCrop(rotW, rotH, getAspectValue(nextAspect)));
  };

  const handleReset = () => {
    setRotation(0);
    setAspect('free');
    setCrop(FULL_CROP);
    setError(null);
  };

  const beginDrag = useCallback(
    (mode: DragMode, e: React.PointerEvent<HTMLElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        mode,
        startX: e.clientX,
        startY: e.clientY,
        startCrop: { ...crop },
        rectWidth: rect.width,
        rectHeight: rect.height,
      };
    },
    [crop]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      const drag = dragRef.current;
      if (!drag) return;

      const dx = (e.clientX - drag.startX) / drag.rectWidth;
      const dy = (e.clientY - drag.startY) / drag.rectHeight;
      const s = drag.startCrop;
      const fixedAspect = getAspectValue(aspect);
      const imageRatio = rotH > 0 ? rotW / rotH : 1;

      if (drag.mode === 'move') {
        const nx = Math.max(0, Math.min(1 - s.w, s.x + dx));
        const ny = Math.max(0, Math.min(1 - s.h, s.y + dy));
        setCrop({ x: nx, y: ny, w: s.w, h: s.h });
        return;
      }

      let left = s.x;
      let top = s.y;
      let right = s.x + s.w;
      let bottom = s.y + s.h;

      if (drag.mode === 'nw' || drag.mode === 'sw') {
        left = Math.max(0, Math.min(right - MIN_CROP_FRAC, s.x + dx));
      }
      if (drag.mode === 'ne' || drag.mode === 'se') {
        right = Math.min(1, Math.max(left + MIN_CROP_FRAC, s.x + s.w + dx));
      }
      if (drag.mode === 'nw' || drag.mode === 'ne') {
        top = Math.max(0, Math.min(bottom - MIN_CROP_FRAC, s.y + dy));
      }
      if (drag.mode === 'sw' || drag.mode === 'se') {
        bottom = Math.min(1, Math.max(top + MIN_CROP_FRAC, s.y + s.h + dy));
      }

      let w = right - left;
      let h = bottom - top;

      // Enforce selected aspect ratio in pixel coordinates if not Free
      if (fixedAspect && imageRatio > 0) {
        const desiredH = (w * imageRatio) / fixedAspect;
        const maxH = drag.mode === 'nw' || drag.mode === 'ne' ? bottom : 1 - top;
        if (desiredH <= maxH && desiredH >= MIN_CROP_FRAC) {
          h = desiredH;
          if (drag.mode === 'nw' || drag.mode === 'ne') {
            top = bottom - h;
          }
        } else {
          h = Math.max(MIN_CROP_FRAC, Math.min(maxH, desiredH));
          w = (h * fixedAspect) / imageRatio;
          if (drag.mode === 'nw' || drag.mode === 'sw') {
            left = Math.max(0, right - w);
          } else {
            right = Math.min(1, left + w);
            w = right - left;
          }
          if (drag.mode === 'nw' || drag.mode === 'ne') {
            top = Math.max(0, bottom - h);
          }
        }
      }

      setCrop({
        x: Math.max(0, left),
        y: Math.max(0, top),
        w: Math.max(MIN_CROP_FRAC, Math.min(1 - left, w)),
        h: Math.max(MIN_CROP_FRAC, Math.min(1 - top, h)),
      });
    },
    [aspect, rotW, rotH]
  );

  const endDrag = useCallback(() => {
    dragRef.current = null;
  }, []);

  const handleApply = async () => {
    if (!file || isApplying) return;
    setIsApplying(true);
    setError(null);
    try {
      const edited = await renderRotatedAndCroppedFile(file, rotation, crop);
      onApply(edited);
      onClose();
    } catch {
      setError(t.saveError);
    } finally {
      setIsApplying(false);
    }
  };

  if (!file) return null;

  const aspectOptions: { key: AspectOption; label: string }[] = [
    { key: 'free', label: t.original },
    { key: '1:1', label: '1:1' },
    { key: '4:3', label: '4:3' },
    { key: '3:4', label: '3:4' },
    { key: '16:9', label: '16:9' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="editor-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isApplying) onClose();
      }}
    >
      <div className="animate-fade-up flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#d6e5db] dark:border-[#243d32] bg-white dark:bg-[#12201a] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#e4eee7] dark:border-[#20352c]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Crop
              className="h-5 w-5 shrink-0 text-[#2d6a4f] dark:text-[#86cfa7]"
              aria-hidden="true"
            />
            <h2
              id="editor-modal-title"
              className="truncate font-display text-lg font-semibold text-[#132920] dark:text-[#edf6f1]"
            >
              {t.title}
            </h2>
          </div>
          <button
            type="button"
            disabled={isApplying}
            onClick={onClose}
            aria-label={t.cancel}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#4f695c] dark:text-[#a8c2b4] hover:bg-[#e8f3ec] dark:hover:bg-[#1c3429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Interactive canvas stage */}
        <div className="flex flex-1 flex-col items-center justify-center bg-[#0d1813] p-4 sm:p-6 overflow-hidden min-h-[260px]">
          <div
            ref={stageRef}
            className="relative inline-block max-w-full max-h-[50vh] select-none touch-none leading-none"
          >
            <canvas
              ref={canvasRef}
              className="block max-w-full max-h-[50vh] w-auto h-auto rounded-lg"
            />

            {rotW > 0 && rotH > 0 && (
              <>
                {/* Dimmed outside masks */}
                <div
                  className="pointer-events-none absolute left-0 right-0 top-0 bg-black/55"
                  style={{ height: `${crop.y * 100}%` }}
                />
                <div
                  className="pointer-events-none absolute left-0 right-0 bottom-0 bg-black/55"
                  style={{ height: `${(1 - crop.y - crop.h) * 100}%` }}
                />
                <div
                  className="pointer-events-none absolute left-0 bg-black/55"
                  style={{
                    top: `${crop.y * 100}%`,
                    height: `${crop.h * 100}%`,
                    width: `${crop.x * 100}%`,
                  }}
                />
                <div
                  className="pointer-events-none absolute right-0 bg-black/55"
                  style={{
                    top: `${crop.y * 100}%`,
                    height: `${crop.h * 100}%`,
                    width: `${(1 - crop.x - crop.w) * 100}%`,
                  }}
                />

                {/* Active crop rectangle */}
                <div
                  onPointerDown={(e) => beginDrag('move', e)}
                  onPointerMove={onPointerMove}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  className="absolute border-2 border-[#f3faf6] cursor-move shadow-[0_0_0_1px_rgba(0,0,0,0.45)]"
                  style={{
                    left: `${crop.x * 100}%`,
                    top: `${crop.y * 100}%`,
                    width: `${crop.w * 100}%`,
                    height: `${crop.h * 100}%`,
                  }}
                >
                  {/* Rule of thirds guides */}
                  <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                    {Array.from({ length: 9 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="border-[0.5px] border-white/25"
                      />
                    ))}
                  </div>

                  {/* Corner handles */}
                  {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => {
                    const posClass =
                      corner === 'nw'
                        ? '-left-2 -top-2 cursor-nwse-resize'
                        : corner === 'ne'
                          ? '-right-2 -top-2 cursor-nesw-resize'
                          : corner === 'sw'
                            ? '-left-2 -bottom-2 cursor-nesw-resize'
                            : '-right-2 -bottom-2 cursor-nwse-resize';

                    return (
                      <div
                        key={corner}
                        onPointerDown={(e) => beginDrag(corner, e)}
                        onPointerMove={onPointerMove}
                        onPointerUp={endDrag}
                        onPointerCancel={endDrag}
                        className={`absolute h-4 w-4 rounded-full bg-white border-2 border-[#163d2c] shadow-sm ${posClass}`}
                      />
                    );
                  })}
                </div>
              </>
            )}
          </div>
          <p className="mt-3 text-xs text-[#9cb9ab]">{t.dragHint}</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-3 px-5 py-4 bg-[#f5faf7] dark:bg-[#0f1d17] border-t border-[#e4eee7] dark:border-[#20352c]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Rotation buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleRotate(-90)}
                disabled={isApplying}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#c7dbcf] dark:border-[#2a4538] bg-white dark:bg-[#15251e] px-3 text-xs font-medium text-[#1b3a2c] dark:text-[#e2f0e8] hover:bg-[#e8f3ec] dark:hover:bg-[#1d342a] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.rotateLeft}</span>
              </button>
              <button
                type="button"
                onClick={() => handleRotate(90)}
                disabled={isApplying}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#c7dbcf] dark:border-[#2a4538] bg-white dark:bg-[#15251e] px-3 text-xs font-medium text-[#1b3a2c] dark:text-[#e2f0e8] hover:bg-[#e8f3ec] dark:hover:bg-[#1d342a] cursor-pointer whitespace-nowrap"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.rotateRight}</span>
              </button>
            </div>

            {/* Aspect ratio presets */}
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label={t.aspectRatio}
            >
              {aspectOptions.map((opt) => {
                const active = aspect === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleAspectSelect(opt.key)}
                    aria-pressed={active}
                    className={[
                      'h-8 rounded-lg px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                      active
                        ? 'bg-[#163d2c] text-white dark:bg-[#2d6a4f]'
                        : 'bg-[#e6f2eb] text-[#224434] hover:bg-[#d5eade] dark:bg-[#193026] dark:text-[#b2dbc4] dark:hover:bg-[#213e31]',
                    ].join(' ')}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs text-[#9b2f24] dark:text-[#f2a69e]">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#e1ece5] dark:border-[#1f352b]">
            <button
              type="button"
              onClick={handleReset}
              disabled={isApplying}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-[#4f695c] dark:text-[#9eb8aa] hover:bg-[#e8f3ec] dark:hover:bg-[#1a3026] cursor-pointer whitespace-nowrap"
            >
              <Undo2 className="h-4 w-4" aria-hidden="true" />
              <span>{t.reset}</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isApplying}
                className="inline-flex h-10 items-center rounded-xl border border-[#c7dbcf] dark:border-[#2a4538] bg-white dark:bg-[#15251e] px-4 text-sm font-medium text-[#1b3a2c] dark:text-[#e2f0e8] hover:bg-[#e8f3ec] dark:hover:bg-[#1d342a] cursor-pointer whitespace-nowrap"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={handleApply}
                disabled={isApplying}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#163d2c] dark:bg-[#2d6a4f] px-5 text-sm font-semibold text-white hover:bg-[#1f513b] dark:hover:bg-[#388060] disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                {isApplying ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{t.applying}</span>
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>{t.apply}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
