import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  Check,
  Loader2,
  RefreshCw,
  RotateCcw,
  X,
} from 'lucide-react';
import type { Translations } from '../lib/i18n';
import { isCameraCaptureSupported } from '../lib/speech';

interface CameraModalProps {
  isOpen: boolean;
  t: Translations['camera'];
  onCapture: (file: File) => void;
  onClose: () => void;
}

export function CameraModal({ isOpen, t, onCapture, onClose }: CameraModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const capturedUrlRef = useRef<string | null>(null);

  const [facingMode, setFacingMode] = useState<'environment' | 'user'>(
    'environment'
  );
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const clearCaptured = useCallback(() => {
    if (capturedUrlRef.current) {
      URL.revokeObjectURL(capturedUrlRef.current);
      capturedUrlRef.current = null;
    }
    setCapturedFile(null);
    setCapturedUrl(null);
  }, []);

  const startStream = useCallback(
    async (mode: 'environment' | 'user') => {
      stopStream();
      setError(null);

      if (!isCameraCaptureSupported()) {
        setError(t.notSupported);
        return;
      }

      setIsStarting(true);
      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: mode } },
            audio: false,
          });
        } catch {
          // Fallback if requested facingMode isn't available on desktop webcams
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {
            // Autoplay promise may reject transiently; video element autoPlay handles playback
          });
        }
      } catch (err) {
        if (
          err instanceof DOMException &&
          (err.name === 'NotAllowedError' ||
            err.name === 'PermissionDeniedError')
        ) {
          setError(t.permissionDenied);
        } else {
          setError(t.genericError);
        }
      } finally {
        setIsStarting(false);
      }
    },
    [stopStream, t.genericError, t.notSupported, t.permissionDenied]
  );

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      clearCaptured();
      setError(null);
      return;
    }

    if (!capturedFile) {
      void startStream(facingMode);
    }

    return () => {
      stopStream();
    };
  }, [isOpen, facingMode, capturedFile, startStream, stopStream, clearCaptured]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      stopStream();
      clearCaptured();
    };
  }, [stopStream, clearCaptured]);

  if (!isOpen) return null;

  const handleCapture = async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.92)
    );
    if (!blob) {
      setError(t.genericError);
      return;
    }

    const fileName = `camera-${new Date()
      .toISOString()
      .replace(/[:.]/g, '-')
      .slice(0, 19)}.jpg`;
    const file = new File([blob], fileName, {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });

    const url = URL.createObjectURL(file);
    clearCaptured();
    stopStream();
    capturedUrlRef.current = url;
    setCapturedFile(file);
    setCapturedUrl(url);
  };

  const handleRetake = () => {
    clearCaptured();
    void startStream(facingMode);
  };

  const handleUsePhoto = () => {
    if (!capturedFile) return;
    onCapture(capturedFile);
    onClose();
  };

  const handleSwitchCamera = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="camera-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-fade-up flex w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-[#d6e5db] dark:border-[#243d32] bg-white dark:bg-[#12201a] shadow-2xl">
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#e4eee7] dark:border-[#20352c]">
          <div>
            <h2
              id="camera-modal-title"
              className="font-display text-lg font-semibold text-[#132920] dark:text-[#edf6f1]"
            >
              {t.title}
            </h2>
            <p className="mt-0.5 text-xs text-[#4f695c] dark:text-[#96b0a2]">
              {t.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#4f695c] dark:text-[#a8c2b4] hover:bg-[#e8f3ec] dark:hover:bg-[#1c3429] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="relative flex aspect-[4/3] w-full items-center justify-center bg-[#0d1813] overflow-hidden">
          {capturedUrl ? (
            <img
              src={capturedUrl}
              alt="Captured photo preview"
              className="h-full w-full object-contain"
            />
          ) : error ? (
            <div className="flex flex-col items-center justify-center px-6 text-center text-[#f3cbc6]">
              <AlertCircle className="mb-3 h-9 w-9 text-[#ee9b90]" aria-hidden="true" />
              <p className="text-sm leading-relaxed max-w-sm">{error}</p>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-cover"
              />
              {isStarting && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0d1813]/80 text-[#d8ece1]">
                  <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                  <span className="text-xs font-medium">{t.starting}</span>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 bg-[#f5faf7] dark:bg-[#0f1d17]">
          {capturedUrl ? (
            <>
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#c7dbcf] dark:border-[#2a4538] bg-white dark:bg-[#15251e] px-4 text-sm font-medium text-[#1b3a2c] dark:text-[#e2f0e8] hover:bg-[#e8f3ec] dark:hover:bg-[#1d342a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>{t.retake}</span>
              </button>
              <button
                type="button"
                onClick={handleUsePhoto}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#163d2c] dark:bg-[#2d6a4f] px-5 text-sm font-semibold text-white hover:bg-[#1f513b] dark:hover:bg-[#388060] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer whitespace-nowrap"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{t.usePhoto}</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleSwitchCamera}
                disabled={isStarting || Boolean(error)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#c7dbcf] dark:border-[#2a4538] bg-white dark:bg-[#15251e] px-3.5 text-sm font-medium text-[#1b3a2c] dark:text-[#e2f0e8] hover:bg-[#e8f3ec] dark:hover:bg-[#1d342a] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>{t.switchCamera}</span>
              </button>

              <button
                type="button"
                onClick={handleCapture}
                disabled={isStarting || Boolean(error)}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#163d2c] dark:bg-[#2d6a4f] px-5 text-sm font-semibold text-white hover:bg-[#1f513b] dark:hover:bg-[#388060] disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer whitespace-nowrap"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>{t.capture}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
