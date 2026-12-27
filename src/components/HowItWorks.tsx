import { MessageSquareText, ScanSearch, UploadCloud } from 'lucide-react';
import type { Translations } from '../lib/i18n';

interface HowItWorksProps {
  t: Translations['howItWorks'];
}

export function HowItWorks({ t }: HowItWorksProps) {
  const icons = [UploadCloud, ScanSearch, MessageSquareText] as const;

  return (
    <section aria-labelledby="how-it-works-heading" className="w-full">
      <h2 id="how-it-works-heading" className="sr-only">
        {t.heading}
      </h2>
      <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 rounded-2xl bg-white/75 dark:bg-[#12201a]/80 border border-[#dce8e0] dark:border-[#20352c] p-5 sm:p-6">
        {t.steps.map((step, index) => {
          const Icon = icons[index];
          return (
            <li
              key={step.title}
              className={[
                'flex items-start gap-3.5',
                index > 0
                  ? 'pt-4 md:pt-0 md:pl-5 border-t md:border-t-0 md:border-l border-[#e3ede6] dark:border-[#20352c]'
                  : '',
              ].join(' ')}
            >
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf4ee] dark:bg-[#193026] text-[#1f513b] dark:text-[#90cfa9]"
                aria-hidden="true"
              >
                <Icon className="h-5 w-5" strokeWidth={1.9} />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-[#132920] dark:text-[#ebf5ef]">
                  <span className="mr-1.5 font-mono text-xs font-medium text-[#b86a17] dark:text-[#e6a452] tabular-nums">
                    {index + 1}.
                  </span>
                  {step.title}
                </p>
                <p className="mt-0.5 text-xs sm:text-[13px] leading-relaxed text-[#4f6a5c] dark:text-[#96b0a2]">
                  {step.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
