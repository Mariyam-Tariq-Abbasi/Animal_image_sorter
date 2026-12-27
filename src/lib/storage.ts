import type { GalleryItem, Language, StatsData } from '../types';

const GALLERY_KEY = 'animal-sorter-gallery-v1';
const STATS_KEY = 'animal-sorter-stats-v1';
const LANG_KEY = 'animal-sorter-lang';
const MAX_GALLERY_ITEMS = 50;

export const EMPTY_STATS: StatsData = {
  total: 0,
  success: 0,
  failed: 0,
  totalDurationMs: 0,
};

export function loadGallery(): GalleryItem[] {
  try {
    const raw = localStorage.getItem(GALLERY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GalleryItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as GalleryItem).id === 'string' &&
        typeof (item as GalleryItem).answer === 'string' &&
        typeof (item as GalleryItem).thumbnailDataUrl === 'string' &&
        typeof (item as GalleryItem).fileName === 'string' &&
        typeof (item as GalleryItem).durationMs === 'number' &&
        typeof (item as GalleryItem).timestamp === 'number'
    );
  } catch {
    return [];
  }
}

export function saveGallery(items: GalleryItem[]): {
  savedItems: GalleryItem[];
  trimmed: boolean;
} {
  let candidate = items.slice(0, MAX_GALLERY_ITEMS);
  let trimmed = items.length > MAX_GALLERY_ITEMS;

  while (candidate.length >= 0) {
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(candidate));
      return { savedItems: candidate, trimmed };
    } catch {
      if (candidate.length === 0) {
        return { savedItems: [], trimmed: true };
      }
      candidate = candidate.slice(0, candidate.length - 1);
      trimmed = true;
    }
  }

  return { savedItems: [], trimmed: true };
}

export function loadStats(): StatsData {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...EMPTY_STATS };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return { ...EMPTY_STATS };
    }
    const obj = parsed as Record<string, unknown>;
    return {
      total: typeof obj.total === 'number' && obj.total >= 0 ? obj.total : 0,
      success:
        typeof obj.success === 'number' && obj.success >= 0 ? obj.success : 0,
      failed:
        typeof obj.failed === 'number' && obj.failed >= 0 ? obj.failed : 0,
      totalDurationMs:
        typeof obj.totalDurationMs === 'number' && obj.totalDurationMs >= 0
          ? obj.totalDurationMs
          : 0,
    };
  } catch {
    return { ...EMPTY_STATS };
  }
}

export function saveStats(stats: StatsData): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota issues for stats
  }
}

export function loadLanguage(): Language {
  try {
    const raw = localStorage.getItem(LANG_KEY);
    if (raw === 'ur' || raw === 'en') return raw;
  } catch {
    // Ignore storage failures
  }
  return 'en';
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Ignore storage failures
  }
}
