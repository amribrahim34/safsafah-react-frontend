import Link from 'next/link';
import BoxTray from './BoxTray';
import { earliestDate, isChristmasSeason } from '@/lib/boxes';
import { getFixedT } from '@/lib/i18n-helpers';
import { getLocalizedPath } from '@/lib/localized-path';
import type { GiftBox } from '@/types/api/box.types';

/**
 * The home page invitation to the gift boxes: Christmas wording with a ribbon while an order placed
 * today can still arrive by 7 January, the everyday wording for the rest of the year.
 */
export default function HomeBanner({ box, minLeadDays, lang }: { box: GiftBox; minLeadDays: number; lang: 'ar' | 'en' }) {
  const t = getFixedT(lang, 'boxes');
  const christmas = isChristmasSeason(earliestDate(minLeadDays));

  return (
    <section className="relative mx-2 my-2 overflow-hidden rounded-3xl bg-brand-dark text-white lg:mx-5">
      {christmas && (
        // The ribbon of a wrapped present.
        <span aria-hidden="true" className="absolute inset-y-0 end-8 w-4 bg-brand-terracotta sm:end-14 sm:w-6" />
      )}
      <div className="relative grid items-center gap-6 px-5 py-5 md:grid-cols-[1fr_auto] md:px-10">
        <div className="pe-16 md:pe-0">
          <h2 className="text-xl font-black leading-snug md:text-3xl">{t(christmas ? 'banner.christmasTitle' : 'banner.title')}</h2>
          <p className="mt-2 text-base">
            {t(christmas ? 'banner.christmasText' : 'banner.text', { days: minLeadDays })}
          </p>
          <Link
            href={getLocalizedPath('/boxes', lang)}
            className="mt-4 inline-flex h-12 items-center rounded-xl bg-white px-6 font-bold text-brand-dark hover:bg-brand-cream"
          >
            {t('banner.button')}
          </Link>
        </div>
        <div className="pointer-events-none me-20 hidden w-64 rounded-2xl bg-white p-2 text-brand-ink md:block" aria-hidden="true">
          <BoxTray box={box} lang={lang} />
        </div>
      </div>
    </section>
  );
}
