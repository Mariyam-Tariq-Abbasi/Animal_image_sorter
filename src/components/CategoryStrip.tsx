import { Bird, Compass, Fish, PawPrint } from 'lucide-react';
import type { Translations } from '../lib/i18n';

interface CategoryStripProps {
  t: Translations;
}

export function CategoryStrip({ t }: CategoryStripProps) {
  const categories = [
    { name: t.categories.pets, icon: PawPrint },
    { name: t.categories.birds, icon: Bird },
    { name: t.categories.ocean, icon: Fish },
    { name: t.categories.other, icon: Compass },
  ] as const;

  return (
    <section
      aria-label={t.categoriesLabel}
      className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5"
    >
      <span className="text-xs font-medium text-[#4d6759] dark:text-[#92ad9f] shrink-0">
        {t.categoriesLabel}
      </span>
      <ul className="flex flex-wrap items-center gap-2">
        {categories.map(({ name, icon: Icon }) => (
          <li
            key={name}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#e6f3ec] dark:bg-[#162d23] px-3.5 py-1.5 text-xs font-medium text-[#1b4332] dark:text-[#b9e1ca] border border-[#cde3d6] dark:border-[#244335] whitespace-nowrap"
          >
            <Icon className="h-3.5 w-3.5 text-[#2d6a4f] dark:text-[#7ccaa0]" aria-hidden="true" />
            <span>{name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
