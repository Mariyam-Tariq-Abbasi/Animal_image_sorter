import { Moon, PawPrint, Sun } from 'lucide-react';
import type { Translations } from '../lib/i18n';
import type { Language, ThemeMode } from '../types';

interface HeaderProps {
  theme: ThemeMode;
  language: Language;
  t: Translations;
  onToggleTheme: () => void;
  onChangeLanguage: (lang: Language) => void;
}

export function Header({
  theme,
  language,
  t,
  onToggleTheme,
  onChangeLanguage,
}: HeaderProps) {
  const isDark = theme === 'dark';

  return (
    <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#163d2c] text-[#e8f5ee] dark:bg-[#235740] dark:text-[#e9f7ef] shadow-sm"
            aria-hidden="true"
          >
            <PawPrint className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-tight text-[#12261e] dark:text-[#edf6f1] leading-tight">
              {t.appName}
            </h1>
            <p className="mt-0.5 text-sm text-[#496356] dark:text-[#9cb5a8] leading-snug">
              {t.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
          {/* Language toggle: English / Roman Urdu */}
          <div
            role="group"
            aria-label={t.langToggleAria}
            className="inline-flex h-10 items-center rounded-xl border border-[#cfe0d5] dark:border-[#2a4538] bg-white/80 dark:bg-[#15251e] p-1"
          >
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              aria-pressed={language === 'en'}
              className={[
                'h-full rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f]',
                language === 'en'
                  ? 'bg-[#163d2c] text-white dark:bg-[#2d6a4f]'
                  : 'text-[#445f52] dark:text-[#9ab3a6] hover:text-[#132920] dark:hover:text-[#e8f3ec]',
              ].join(' ')}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('ur')}
              aria-pressed={language === 'ur'}
              className={[
                'h-full rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f]',
                language === 'ur'
                  ? 'bg-[#163d2c] text-white dark:bg-[#2d6a4f]'
                  : 'text-[#445f52] dark:text-[#9ab3a6] hover:text-[#132920] dark:hover:text-[#e8f3ec]',
              ].join(' ')}
            >
              Roman Urdu
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? t.switchToLight : t.switchToDark}
            title={isDark ? t.switchToLight : t.switchToDark}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-[#cfe0d5] dark:border-[#2a4538] bg-white/80 dark:bg-[#15251e] px-3.5 text-sm font-medium text-[#1b3a2c] dark:text-[#dcece3] transition-colors hover:bg-[#e8f3ec] dark:hover:bg-[#1d342a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2d6a4f] dark:focus-visible:ring-[#6ec098] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f3f7f4] dark:focus-visible:ring-offset-[#0b1612] whitespace-nowrap cursor-pointer"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-[#e6a452]" aria-hidden="true" />
                <span className="hidden sm:inline">{t.light}</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[#235740]" aria-hidden="true" />
                <span className="hidden sm:inline">{t.dark}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
