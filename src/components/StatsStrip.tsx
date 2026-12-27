import { useState } from 'react';
import { formatDuration } from '../lib/format';
import type { Translations } from '../lib/i18n';
import type { StatsData } from '../types';

interface StatsStripProps {
  stats: StatsData;
  t: Translations['stats'];
  onReset: () => void;
}

export function StatsStrip({ stats, t, onReset }: StatsStripProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const avgTimeLabel =
    stats.success > 0
      ? formatDuration(Math.round(stats.totalDurationMs / stats.success))
      : '—';

  const metrics = [
    { label: t.total, value: String(stats.total) },
    { label: t.success, value: String(stats.success) },
    { label: t.failed, value: String(stats.failed) },
    { label: t.avgTime, value: avgTimeLabel },
  ];

  return (
    <section
      aria-label={t.heading}
      className="rounded-2xl bg-white/75 dark:bg-[#12201a]/80 border border-[#dce8e0] dark:border-[#20352c] px-5 py-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h2 className="text-xs font-semibold text-[#476153] dark:text-[#96b0a2]">
          {t.heading}
        </h2>

        {stats.total > 0 && (
          <div className="flex items-center gap-2">
            {confirmingReset ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirmingReset(false);
                  }}
                  className="text-xs font-semibold text-[#9b2f24] dark:text-[#f29f95] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a63a3a] rounded px-1 cursor-pointer whitespace-nowrap"
                >
                  {t.resetConfirm}
                </button>
                <span aria-hidden="true" className="text-xs text-[#9cb2a6]">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="text-xs text-[#4f695c] dark:text-[#96b0a2] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] rounded px-1 cursor-pointer whitespace-nowrap"
                >
                  {t.cancel}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="text-xs text-[#546e61] dark:text-[#8fa99c] hover:text-[#1b4332] dark:hover:text-[#cfe7da] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] rounded px-1 cursor-pointer whitespace-nowrap"
              >
                {t.reset}
              </button>
            )}
          </div>
        )}
      </div>

      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-0">
        {metrics.map((m, idx) => (
          <div
            key={m.label}
            className={[
              'flex flex-col',
              idx > 0
                ? 'sm:pl-5 sm:border-l sm:border-[#e3ede6] dark:sm:border-[#20352c]'
                : '',
            ].join(' ')}
          >
            <dt className="text-xs text-[#536d60] dark:text-[#8ea99b]">
              {m.label}
            </dt>
            <dd className="mt-1 font-display text-2xl font-semibold text-[#132920] dark:text-[#edf6f1] tabular-nums leading-none">
              {m.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
