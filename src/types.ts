export interface ApiSuccessResponse {
  answer: string;
}

export type ApiErrorKind =
  | 'network'
  | 'timeout'
  | 'http'
  | 'invalid_json'
  | 'missing_answer';

export interface ApiErrorDetails {
  kind: ApiErrorKind;
  title: string;
  message: string;
  statusCode?: number;
}

export interface AnalysisResult {
  id: string;
  thumbnailUrl: string;
  fileName: string;
  question: string | null;
  answer: string;
  durationMs: number;
  timestamp: number;
}

export interface GalleryItem {
  id: string;
  thumbnailDataUrl: string;
  fileName: string;
  question: string | null;
  answer: string;
  durationMs: number;
  timestamp: number;
}

export interface StatsData {
  total: number;
  success: number;
  failed: number;
  totalDurationMs: number;
}

export type BatchItemStatus = 'queued' | 'analyzing' | 'success' | 'error';

export interface BatchItem {
  id: string;
  file: File;
  previewUrl: string;
  status: BatchItemStatus;
  answer?: string;
  durationMs?: number;
  error?: ApiErrorDetails;
}

export type AnalysisState =
  | { status: 'empty' }
  | { status: 'loading'; startedAt: number }
  | { status: 'success'; result: AnalysisResult }
  | { status: 'error'; error: ApiErrorDetails };

export type ThemeMode = 'light' | 'dark';
export type Language = 'en' | 'ur';
export type AppMode = 'single' | 'batch';
