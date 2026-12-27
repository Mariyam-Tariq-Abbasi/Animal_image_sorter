import { useMemo, useState } from 'react';
import {
  Download,
  History,
  PawPrint,
  Search,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatClockTime, formatDuration } from '../lib/format';
import type { Translations } from '../lib/i18n';
import type { GalleryItem } from '../types';

interface GallerySectionProps {
  items: GalleryItem[];
  storageTrimmed: boolean;
  ttsSupported: boolean;
  speakingId: string | null;
  t: Translations['gallery'];
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
  onExportCsv: () => void;
  onToggleSpeak: (id: string, text: string) => void;
}

export function GallerySection({
  items,
  storageTrimmed,
  ttsSupported,
  speakingId,
  t,
  onDeleteItem,
  onClearAll,
  onExportCsv,
  onToggleSpeak,
}: GallerySectionProps) {
  const [query, setQuery] = useState('');
  const [confirmingClear, setConfirmingClear] = useState(false);

  const filteredItems = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return items;
    return items.filter(
      (item) =>
        item.answer.toLowerCase().includes(trimmed) ||
        (item.question ?? '').toLowerCase().includes(trimmed) ||
        item.fileName.toLowerCase().includes(trimmed)
    );
  }, [items, query]);

  return (
    <section aria-labelledby="gallery-heading" className="w-full">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <History
            className="h-5 w-5 shrink-0 text-[#2d6a4f] dark:text-[#86cfa7]"
            aria-hidden="true"
          />
          <h2
            id="gallery-heading"
            className="font-display text-lg font-semibold text-[#132920] dark:text-[#edf6f1]"
          >
            {t.heading}
          </h2>
          {items.length > 0 && (
            <span className="text-xs text-[#546e61] dark:text-[#8ea99b] font-mono tabular-nums">
              {items.length}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={items.length === 0}
            onClick={onExportCsv}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-[#cde0d4] dark:border-[#274035] bg-white/90 dark:bg-[#14241d] px-3.5 text-xs font-medium text-[#1b3a2c] dark:text-[#dcece3] transition-colors hover:bg-[#e8f3ec] dark:hover:bg-[#1d342a] disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.exportCsv}</span>
          </button>

          {items.length > 0 &&
            (confirmingClear ? (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmingClear(false);
                    setQuery('');
                  }}
                  className="inline-flex h-9 items-center rounded-xl bg-[#9b2f24] px-3 text-xs font-semibold text-white hover:bg-[#b2382b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a63a3a] cursor-pointer whitespace-nowrap"
                >
                  {t.confirmClear}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingClear(false)}
                  className="inline-flex h-9 items-center rounded-xl border border-[#d6e4db] dark:border-[#274035] bg-white dark:bg-[#14241d] px-3 text-xs font-medium text-[#4f695c] dark:text-[#a8c2b4] hover:bg-[#e8f3ec] dark:hover:bg-[#1d342a] cursor-pointer whitespace-nowrap"
                >
                  {t.cancel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingClear(true)}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-[#d6e4db] dark:border-[#274035] bg-white/80 dark:bg-[#14241d] px-3.5 text-xs font-medium text-[#4f695c] dark:text-[#a8c2b4] transition-colors hover:bg-[#fdf2f0] hover:text-[#8f2d24] hover:border-[#eccbc6] dark:hover:bg-[#2c1a18] dark:hover:text-[#f2a69e] dark:hover:border-[#512d29] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.clearAll}</span>
              </button>
            ))}
        </div>
      </div>

      {/* Search box */}
      {items.length > 0 && (
        <div className="relative mb-4">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#647e71] dark:text-[#7c998b]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="w-full h-10 rounded-xl border border-[#cfe0d5] dark:border-[#263f34] bg-white/90 dark:bg-[#12201a] pl-10 pr-10 text-sm text-[#132920] dark:text-[#edf6f1] placeholder:text-[#6d8679] dark:placeholder:text-[#6b8678] focus:border-[#2d6a4f] dark:focus:border-[#6ec098] focus:outline-none focus:ring-2 focus:ring-[#2d6a4f]/20"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t.clearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#5c7669] dark:text-[#8ea99b] hover:bg-[#e8f3ec] dark:hover:bg-[#1c3429] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {storageTrimmed && (
        <p className="mb-3 text-xs text-[#9c5a13] dark:text-[#e6a452]">
          {t.storageWarning}
        </p>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#cdded3] dark:border-[#253c31] bg-white/50 dark:bg-[#101e18]/70 px-6 py-8 text-center">
          <p className="text-sm font-medium text-[#3b5648] dark:text-[#b4cfc0]">
            {t.emptyTitle}
          </p>
          <p className="mt-1 text-xs text-[#5d776a] dark:text-[#87a294]">
            {t.emptySubtitle}
          </p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#cdded3] dark:border-[#253c31] bg-white/50 dark:bg-[#101e18]/70 px-6 py-8 text-center">
          <p className="text-sm text-[#546e61] dark:text-[#8ca799]">
            {t.noMatches}
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredItems.map((item) => {
            const isSpeaking = speakingId === item.id;
            return (
              <li
                key={item.id}
                className="animate-fade-up flex items-start gap-3.5 rounded-2xl border border-[#dce8e0] dark:border-[#20352c] bg-white/90 dark:bg-[#12201a] p-4 shadow-[0_4px_18px_-12px_rgba(16,46,33,0.12)] dark:shadow-none"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#e6f1ea] dark:bg-[#193026] flex items-center justify-center">
                  {item.thumbnailDataUrl ? (
                    <img
                      src={item.thumbnailDataUrl}
                      alt={`Thumbnail of ${item.fileName}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <PawPrint
                      className="h-6 w-6 text-[#3b6e55] dark:text-[#7db397]"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-display text-sm sm:text-base font-semibold text-[#132920] dark:text-[#edf6f1] break-words leading-snug">
                      {item.answer}
                    </p>

                    <div className="flex items-center gap-1 shrink-0">
                      {ttsSupported && (
                        <button
                          type="button"
                          onClick={() => onToggleSpeak(item.id, item.answer)}
                          aria-label={isSpeaking ? t.stopReading : t.readAloud}
                          title={isSpeaking ? t.stopReading : t.readAloud}
                          className={[
                            'inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f]',
                            isSpeaking
                              ? 'bg-[#e2f2e8] text-[#163d2c] dark:bg-[#224737] dark:text-[#9ae0b9]'
                              : 'text-[#556f62] dark:text-[#8ea99b] hover:bg-[#e8f3ec] dark:hover:bg-[#1c3429]',
                          ].join(' ')}
                        >
                          {isSpeaking ? (
                            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        aria-label={`${t.deleteItem}: ${item.fileName}`}
                        title={t.deleteItem}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#7d4949] dark:text-[#cf9a9a] hover:bg-[#fdf2f0] hover:text-[#9b2f24] dark:hover:bg-[#2c1c1c] dark:hover:text-[#f2a69e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a63a3a] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-1 text-xs text-[#4e685b] dark:text-[#9cb5a8] break-words">
                    {item.question ? (
                      <>
                        <span className="font-medium text-[#224434] dark:text-[#c7dfd2]">
                          {t.questionPrefix}
                        </span>{' '}
                        {item.question}
                      </>
                    ) : (
                      <span className="italic opacity-80">{t.noQuestion}</span>
                    )}
                  </p>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-[#5c7669] dark:text-[#85a092] font-mono tabular-nums">
                    <span className="truncate max-w-[140px] font-sans" title={item.fileName}>
                      {item.fileName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDuration(item.durationMs)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatClockTime(item.timestamp)}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
