import { useCallback, useEffect, useRef, useState } from 'react';
import { Layers, Image as ImageIcon } from 'lucide-react';
import { BatchPanel, MAX_BATCH_SIZE } from './components/BatchPanel';
import { CameraModal } from './components/CameraModal';
import { CategoryStrip } from './components/CategoryStrip';
import { GallerySection } from './components/GallerySection';
import { Header } from './components/Header';
import { HowItWorks } from './components/HowItWorks';
import { ImageEditorModal } from './components/ImageEditorModal';
import { QuestionForm } from './components/QuestionForm';
import { ResultPanel } from './components/ResultPanel';
import { StatsStrip } from './components/StatsStrip';
import { UploadZone } from './components/UploadZone';
import { AnimalApiError, analyzeAnimalImage } from './lib/api';
import { downloadGalleryCsv } from './lib/csv';
import {
  extractImageFromClipboard,
  formatFileSize,
  validateImageFile,
} from './lib/format';
import { TRANSLATIONS } from './lib/i18n';
import { createThumbnailDataUrl } from './lib/imageUtils';
import {
  isCameraCaptureSupported,
  isSpeechSynthesisSupported,
} from './lib/speech';
import {
  EMPTY_STATS,
  loadGallery,
  loadLanguage,
  loadStats,
  saveGallery,
  saveLanguage,
  saveStats,
} from './lib/storage';
import type {
  AnalysisResult,
  AnalysisState,
  ApiErrorDetails,
  AppMode,
  BatchItem,
  GalleryItem,
  Language,
  StatsData,
  ThemeMode,
} from './types';

const THEME_STORAGE_KEY = 'animal-sorter-theme';

function getInitialTheme(): ThemeMode {
  if (typeof document !== 'undefined') {
    return document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light';
  }
  return 'light';
}

function generateId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [language, setLanguage] = useState<Language>(loadLanguage);
  const [mode, setMode] = useState<AppMode>('single');

  // Single mode state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [analysisState, setAnalysisState] = useState<AnalysisState>({
    status: 'empty',
  });

  // Shared optional question
  const [question, setQuestion] = useState('');

  // Batch mode state
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  const [batchValidationError, setBatchValidationError] = useState<string | null>(
    null
  );
  const [isBatchRunning, setIsBatchRunning] = useState(false);

  // Persisted gallery & stats
  const [gallery, setGallery] = useState<GalleryItem[]>(loadGallery);
  const [storageTrimmed, setStorageTrimmed] = useState(false);
  const [stats, setStats] = useState<StatsData>(loadStats);

  // Modals
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState<{
    kind: 'single' | 'batch';
    id?: string;
    file: File;
  } | null>(null);

  // Feature detection (stable per browser session)
  const [cameraSupported] = useState(() => isCameraCaptureSupported());
  const [ttsSupported] = useState(() => isSpeechSynthesisSupported());
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  // Refs for cleanup and async safety
  const activeRequestRef = useRef<AbortController | null>(null);
  const batchAbortRef = useRef<AbortController | null>(null);
  const batchCancelRequestedRef = useRef(false);
  const previewUrlRef = useRef<string | null>(null);
  const activeResultUrlRef = useRef<string | null>(null);
  const batchItemsRef = useRef<BatchItem[]>([]);
  const isLoadingRef = useRef(false);
  const isBatchRunningRef = useRef(false);
  const languageRef = useRef<Language>(language);

  const t = TRANSLATIONS[language];

  useEffect(() => {
    previewUrlRef.current = previewUrl;
  }, [previewUrl]);

  useEffect(() => {
    activeResultUrlRef.current =
      analysisState.status === 'success'
        ? analysisState.result.thumbnailUrl
        : null;
    isLoadingRef.current = analysisState.status === 'loading';
  }, [analysisState]);

  useEffect(() => {
    batchItemsRef.current = batchItems;
  }, [batchItems]);

  useEffect(() => {
    isBatchRunningRef.current = isBatchRunning;
  }, [isBatchRunning]);

  useEffect(() => {
    languageRef.current = language;
    saveLanguage(language);
  }, [language]);

  // Sync theme class on <html> and persist UI preference
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      activeRequestRef.current?.abort();
      batchAbortRef.current?.abort();
      if (isSpeechSynthesisSupported()) {
        window.speechSynthesis.cancel();
      }
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
      if (activeResultUrlRef.current) {
        URL.revokeObjectURL(activeResultUrlRef.current);
      }
      for (const item of batchItemsRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  const localizeValidationError = useCallback(
    (file: File): string | null => {
      const check = validateImageFile(file);
      if (check.valid) return null;
      const strings = TRANSLATIONS[languageRef.current].upload;
      if (file.size === 0) return strings.emptyFile;
      if (file.size > 10 * 1024 * 1024) {
        return strings.tooLarge(file.name, formatFileSize(file.size));
      }
      return strings.invalidFormat(file.name);
    },
    []
  );

  const localizeApiError = useCallback((err: unknown): ApiErrorDetails => {
    const errs = TRANSLATIONS[languageRef.current].errors;
    if (err instanceof AnimalApiError) {
      const statusLabel = err.details.statusCode
        ? String(err.details.statusCode)
        : undefined;
      const loc = errs[err.details.kind];
      return {
        ...err.details,
        title: loc ? loc.title(statusLabel) : err.details.title,
        message: loc ? loc.message(statusLabel) : err.details.message,
      };
    }
    return {
      kind: 'network',
      title: errs.network.title(),
      message: errs.network.message(),
    };
  }, []);

  const recordStats = useCallback((ok: boolean, durationMs?: number) => {
    setStats((prev) => {
      const next: StatsData = {
        total: prev.total + 1,
        success: prev.success + (ok ? 1 : 0),
        failed: prev.failed + (ok ? 0 : 1),
        totalDurationMs:
          prev.totalDurationMs + (ok && durationMs ? durationMs : 0),
      };
      saveStats(next);
      return next;
    });
  }, []);

  const saveToGallery = useCallback(
    async (
      file: File,
      entry: {
        id: string;
        question: string | null;
        answer: string;
        durationMs: number;
        timestamp: number;
      }
    ) => {
      let thumb = '';
      try {
        thumb = await createThumbnailDataUrl(file, 160, 0.65);
      } catch {
        thumb = '';
      }

      const galleryItem: GalleryItem = {
        id: entry.id,
        thumbnailDataUrl: thumb,
        fileName: file.name,
        question: entry.question,
        answer: entry.answer,
        durationMs: entry.durationMs,
        timestamp: entry.timestamp,
      };

      setGallery((prev) => {
        const { savedItems, trimmed } = saveGallery([galleryItem, ...prev]);
        setStorageTrimmed(trimmed);
        return savedItems;
      });
    },
    []
  );

  // Speech synthesis (Read aloud)
  const handleToggleSpeak = useCallback(
    (id: string, text: string) => {
      if (!isSpeechSynthesisSupported()) return;

      if (speakingId === id) {
        window.speechSynthesis.cancel();
        setSpeakingId(null);
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = languageRef.current === 'ur' ? 'ur-PK' : 'en-US';
      utterance.onend = () => setSpeakingId(null);
      utterance.onerror = () => setSpeakingId(null);
      setSpeakingId(id);
      window.speechSynthesis.speak(utterance);
    },
    [speakingId]
  );

  // Single image handlers
  const handleFileSelected = useCallback(
    (file: File) => {
      if (isLoadingRef.current) return;

      const err = localizeValidationError(file);
      if (err) {
        setValidationError(err);
        return;
      }

      setValidationError(null);
      const oldPreview = previewUrlRef.current;
      const newPreview = URL.createObjectURL(file);
      setSelectedFile(file);
      setPreviewUrl(newPreview);
      if (oldPreview && oldPreview !== newPreview) {
        URL.revokeObjectURL(oldPreview);
      }
    },
    [localizeValidationError]
  );

  const handleRemoveFile = useCallback(() => {
    if (isLoadingRef.current) return;
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setValidationError(null);
  }, []);

  const handleAnalyzeAnother = useCallback(() => {
    if (isLoadingRef.current) return;
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }
    if (activeResultUrlRef.current) {
      URL.revokeObjectURL(activeResultUrlRef.current);
    }
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setValidationError(null);
    setQuestion('');
    setAnalysisState({ status: 'empty' });
  }, []);

  const handleAnalyzeSingle = useCallback(async () => {
    if (!selectedFile || isLoadingRef.current) return;

    activeRequestRef.current?.abort();
    const controller = new AbortController();
    activeRequestRef.current = controller;

    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }

    const fileToAnalyze = selectedFile;
    const trimmedQuestion = question.trim();
    const oldResultUrl = activeResultUrlRef.current;

    setValidationError(null);
    setAnalysisState({ status: 'loading', startedAt: Date.now() });

    try {
      const { data, durationMs } = await analyzeAnimalImage(
        fileToAnalyze,
        trimmedQuestion || undefined,
        controller.signal
      );

      if (controller.signal.aborted) return;

      const id = generateId();
      const timestamp = Date.now();
      const thumbnailUrl = URL.createObjectURL(fileToAnalyze);
      const result: AnalysisResult = {
        id,
        thumbnailUrl,
        fileName: fileToAnalyze.name,
        question: trimmedQuestion || null,
        answer: data.answer,
        durationMs,
        timestamp,
      };

      setAnalysisState({ status: 'success', result });
      if (oldResultUrl && oldResultUrl !== thumbnailUrl) {
        URL.revokeObjectURL(oldResultUrl);
      }

      recordStats(true, durationMs);
      void saveToGallery(fileToAnalyze, {
        id,
        question: trimmedQuestion || null,
        answer: data.answer,
        durationMs,
        timestamp,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }

      const details = localizeApiError(err);
      setAnalysisState({ status: 'error', error: details });
      recordStats(false);

      if (oldResultUrl) {
        URL.revokeObjectURL(oldResultUrl);
      }
    } finally {
      if (activeRequestRef.current === controller) {
        activeRequestRef.current = null;
      }
    }
  }, [selectedFile, question, localizeApiError, recordStats, saveToGallery]);

  // Batch handlers
  const handleAddBatchFiles = useCallback(
    (files: File[]) => {
      if (isBatchRunningRef.current) return;
      const current = batchItemsRef.current;
      const remaining = Math.max(0, MAX_BATCH_SIZE - current.length);

      if (remaining === 0) {
        setBatchValidationError(
          TRANSLATIONS[languageRef.current].upload.batchLimitReached(
            MAX_BATCH_SIZE
          )
        );
        return;
      }

      const toAdd: BatchItem[] = [];
      let firstError: string | null = null;

      for (const file of files) {
        if (toAdd.length >= remaining) {
          if (!firstError) {
            firstError =
              TRANSLATIONS[languageRef.current].upload.batchLimitReached(
                MAX_BATCH_SIZE
              );
          }
          break;
        }
        const err = localizeValidationError(file);
        if (err) {
          if (!firstError) firstError = err;
          continue;
        }
        toAdd.push({
          id: generateId(),
          file,
          previewUrl: URL.createObjectURL(file),
          status: 'queued',
        });
      }

      setBatchValidationError(firstError);
      if (toAdd.length > 0) {
        setBatchItems((prev) => [...prev, ...toAdd]);
      }
    },
    [localizeValidationError]
  );

  const handleRemoveBatchItem = useCallback((id: string) => {
    if (isBatchRunningRef.current) return;
    setBatchItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const handleClearBatchQueue = useCallback(() => {
    if (isBatchRunningRef.current) return;
    for (const item of batchItemsRef.current) {
      URL.revokeObjectURL(item.previewUrl);
    }
    setBatchItems([]);
    setBatchValidationError(null);
  }, []);

  const runBatchForIds = useCallback(
    async (idsToRun: string[]) => {
      if (isBatchRunningRef.current || idsToRun.length === 0) return;

      batchCancelRequestedRef.current = false;
      setIsBatchRunning(true);
      const trimmedQuestion = question.trim();

      for (const id of idsToRun) {
        if (batchCancelRequestedRef.current) break;

        const target = batchItemsRef.current.find((item) => item.id === id);
        if (!target) continue;

        setBatchItems((prev) =>
          prev.map((item) =>
            item.id === id
              ? { ...item, status: 'analyzing', error: undefined }
              : item
          )
        );

        const controller = new AbortController();
        batchAbortRef.current = controller;

        try {
          const { data, durationMs } = await analyzeAnimalImage(
            target.file,
            trimmedQuestion || undefined,
            controller.signal
          );

          if (controller.signal.aborted) {
            setBatchItems((prev) =>
              prev.map((item) =>
                item.id === id ? { ...item, status: 'queued' } : item
              )
            );
            break;
          }

          const timestamp = Date.now();
          setBatchItems((prev) =>
            prev.map((item) =>
              item.id === id
                ? {
                    ...item,
                    status: 'success',
                    answer: data.answer,
                    durationMs,
                    error: undefined,
                  }
                : item
            )
          );

          recordStats(true, durationMs);
          void saveToGallery(target.file, {
            id: generateId(),
            question: trimmedQuestion || null,
            answer: data.answer,
            durationMs,
            timestamp,
          });
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            setBatchItems((prev) =>
              prev.map((item) =>
                item.id === id ? { ...item, status: 'queued' } : item
              )
            );
            break;
          }

          const details = localizeApiError(err);
          setBatchItems((prev) =>
            prev.map((item) =>
              item.id === id
                ? { ...item, status: 'error', error: details }
                : item
            )
          );
          recordStats(false);
        } finally {
          if (batchAbortRef.current === controller) {
            batchAbortRef.current = null;
          }
        }
      }

      setIsBatchRunning(false);
    },
    [question, localizeApiError, recordStats, saveToGallery]
  );

  const handleStartBatch = useCallback(() => {
    const queuedIds = batchItemsRef.current
      .filter((item) => item.status === 'queued')
      .map((item) => item.id);
    void runBatchForIds(queuedIds);
  }, [runBatchForIds]);

  const handleRetryFailedBatch = useCallback(() => {
    const failedIds = batchItemsRef.current
      .filter((item) => item.status === 'error')
      .map((item) => item.id);
    void runBatchForIds(failedIds);
  }, [runBatchForIds]);

  const handleRetrySingleBatch = useCallback(
    (id: string) => {
      void runBatchForIds([id]);
    },
    [runBatchForIds]
  );

  const handleStopBatch = useCallback(() => {
    batchCancelRequestedRef.current = true;
    batchAbortRef.current?.abort();
  }, []);

  // Camera capture output handler
  const handleCameraCaptured = useCallback(
    (file: File) => {
      if (mode === 'batch') {
        handleAddBatchFiles([file]);
      } else {
        handleFileSelected(file);
      }
    },
    [mode, handleAddBatchFiles, handleFileSelected]
  );

  // Image editor output handler
  const handleEditorApplied = useCallback(
    (editedFile: File) => {
      if (!editingTarget) return;

      if (editingTarget.kind === 'single') {
        handleFileSelected(editedFile);
      } else if (editingTarget.kind === 'batch' && editingTarget.id) {
        const targetId = editingTarget.id;
        setBatchItems((prev) =>
          prev.map((item) => {
            if (item.id !== targetId) return item;
            URL.revokeObjectURL(item.previewUrl);
            return {
              ...item,
              file: editedFile,
              previewUrl: URL.createObjectURL(editedFile),
              status: 'queued',
              answer: undefined,
              durationMs: undefined,
              error: undefined,
            };
          })
        );
      }
      setEditingTarget(null);
    },
    [editingTarget, handleFileSelected]
  );

  // Gallery actions
  const handleDeleteGalleryItem = useCallback((id: string) => {
    setGallery((prev) => {
      const next = prev.filter((item) => item.id !== id);
      const { savedItems, trimmed } = saveGallery(next);
      setStorageTrimmed(trimmed);
      return savedItems;
    });
  }, []);

  const handleClearGallery = useCallback(() => {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }
    setGallery([]);
    setStorageTrimmed(false);
    saveGallery([]);
  }, []);

  const handleExportCsv = useCallback(() => {
    downloadGalleryCsv(gallery);
  }, [gallery]);

  const handleResetStats = useCallback(() => {
    const reset = { ...EMPTY_STATS };
    setStats(reset);
    saveStats(reset);
  }, []);

  // Global clipboard paste support for images
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (isCameraOpen || editingTarget) return;
      if (mode === 'single' && isLoadingRef.current) return;
      if (mode === 'batch' && isBatchRunningRef.current) return;

      const pastedImage = extractImageFromClipboard(e.clipboardData?.items);
      if (pastedImage) {
        e.preventDefault();
        if (mode === 'batch') {
          handleAddBatchFiles([pastedImage]);
        } else {
          handleFileSelected(pastedImage);
        }
      }
    };

    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [
    mode,
    isCameraOpen,
    editingTarget,
    handleAddBatchFiles,
    handleFileSelected,
  ]);

  const isSingleLoading = analysisState.status === 'loading';
  const isSpeakingResult =
    analysisState.status === 'success' &&
    speakingId === analysisState.result.id;

  return (
    <div className="botanical-canvas min-h-screen flex flex-col">
      <Header
        theme={theme}
        language={language}
        t={t}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
        }
        onChangeLanguage={setLanguage}
      />

      <main className="w-full max-w-5xl mx-auto flex-1 px-4 sm:px-6 pb-14 pt-2 flex flex-col gap-6 sm:gap-7">
        {/* Top row: Category chips & Single / Batch segmented toggle */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <CategoryStrip t={t} />

          <div
            role="tablist"
            aria-label="Upload mode"
            className="inline-flex self-start md:self-auto items-center rounded-xl bg-[#e4f0e8] dark:bg-[#14261f] p-1 border border-[#cfe0d5] dark:border-[#233d32]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'single'}
              disabled={isBatchRunning}
              onClick={() => setMode('single')}
              className={[
                'inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f]',
                mode === 'single'
                  ? 'bg-white dark:bg-[#234537] text-[#132920] dark:text-[#edf6f1] shadow-xs'
                  : 'text-[#446153] dark:text-[#96b2a3] hover:text-[#132920] dark:hover:text-[#edf6f1]',
              ].join(' ')}
            >
              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.singleMode}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'batch'}
              disabled={isSingleLoading}
              onClick={() => setMode('batch')}
              className={[
                'inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f]',
                mode === 'batch'
                  ? 'bg-white dark:bg-[#234537] text-[#132920] dark:text-[#edf6f1] shadow-xs'
                  : 'text-[#446153] dark:text-[#96b2a3] hover:text-[#132920] dark:hover:text-[#edf6f1]',
              ].join(' ')}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.batchMode}</span>
            </button>
          </div>
        </div>

        {/* Main card */}
        <section
          aria-label="Image upload and classification"
          className="rounded-3xl border border-[#d6e5db] dark:border-[#21382e] bg-white/95 dark:bg-[#12201a] shadow-[0_18px_48px_-24px_rgba(16,46,33,0.18)] dark:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.65)] p-5 sm:p-7"
        >
          {mode === 'single' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
              <div className="flex flex-col">
                <UploadZone
                  file={selectedFile}
                  previewUrl={previewUrl}
                  validationError={validationError}
                  disabled={isSingleLoading}
                  cameraSupported={cameraSupported}
                  t={t.upload}
                  onFileSelected={handleFileSelected}
                  onRemoveFile={handleRemoveFile}
                  onOpenCamera={() => setIsCameraOpen(true)}
                  onOpenEditor={() => {
                    if (selectedFile) {
                      setEditingTarget({ kind: 'single', file: selectedFile });
                    }
                  }}
                  onClearValidationError={() => setValidationError(null)}
                />

                <QuestionForm
                  question={question}
                  onQuestionChange={setQuestion}
                  onSubmit={handleAnalyzeSingle}
                  hasFile={Boolean(selectedFile)}
                  isLoading={isSingleLoading}
                  language={language}
                  t={t.question}
                />
              </div>

              <div className="flex flex-col">
                <ResultPanel
                  state={analysisState}
                  ttsSupported={ttsSupported}
                  isSpeakingResult={isSpeakingResult}
                  t={t.result}
                  tErrors={t.errors}
                  onRetry={handleAnalyzeSingle}
                  onAnalyzeAnother={handleAnalyzeAnother}
                  onToggleSpeak={handleToggleSpeak}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <BatchPanel
                items={batchItems}
                isRunning={isBatchRunning}
                validationError={batchValidationError}
                cameraSupported={cameraSupported}
                t={t.batch}
                tUpload={t.upload}
                onAddFiles={handleAddBatchFiles}
                onOpenCamera={() => setIsCameraOpen(true)}
                onEditItem={(item) =>
                  setEditingTarget({
                    kind: 'batch',
                    id: item.id,
                    file: item.file,
                  })
                }
                onRemoveItem={handleRemoveBatchItem}
                onStartBatch={handleStartBatch}
                onStopBatch={handleStopBatch}
                onRetryFailed={handleRetryFailedBatch}
                onRetrySingle={handleRetrySingleBatch}
                onClearQueue={handleClearBatchQueue}
                onClearValidationError={() => setBatchValidationError(null)}
              />

              <QuestionForm
                question={question}
                onQuestionChange={setQuestion}
                showSubmitButton={false}
                isLoading={isBatchRunning}
                language={language}
                t={t.question}
              />
            </div>
          )}
        </section>

        <StatsStrip stats={stats} t={t.stats} onReset={handleResetStats} />

        <HowItWorks t={t.howItWorks} />

        <GallerySection
          items={gallery}
          storageTrimmed={storageTrimmed}
          ttsSupported={ttsSupported}
          speakingId={speakingId}
          t={t.gallery}
          onDeleteItem={handleDeleteGalleryItem}
          onClearAll={handleClearGallery}
          onExportCsv={handleExportCsv}
          onToggleSpeak={handleToggleSpeak}
        />
      </main>

      <CameraModal
        isOpen={isCameraOpen}
        t={t.camera}
        onCapture={handleCameraCaptured}
        onClose={() => setIsCameraOpen(false)}
      />

      <ImageEditorModal
        file={editingTarget?.file ?? null}
        t={t.editor}
        onApply={handleEditorApplied}
        onClose={() => setEditingTarget(null)}
      />
    </div>
  );
}
