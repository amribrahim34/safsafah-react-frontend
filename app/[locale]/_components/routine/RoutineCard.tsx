import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Layers } from 'lucide-react';
import { getFixedT } from '@/lib/i18n-helpers';
import { formatEgp } from '@/lib/format-price';
import { pickText, routineSlug } from '@/lib/routines';
import type { RoutineSummary } from '@/types/api/routine.types';
import { localizedName } from '@/lib/localized-name';

interface RoutineCardProps {
  routine: RoutineSummary;
  locale: 'ar' | 'en';
}

/** A routine in a list: its name, what it is for, how many steps, and the price of all of it. */
export default function RoutineCard({ routine, locale }: RoutineCardProps) {
  const isAr = locale === 'ar';
  const t = getFixedT(locale, 'routines');
  const name = localizedName(routine, locale);
  const intro = pickText(routine.heroIntroEn, routine.heroIntroAr, locale);
  const results = pickText(routine.expectedResultsEn, routine.expectedResultsAr, locale);
  const slug = routineSlug(routine, locale);
  const concerns = routine.skinConcerns.slice(0, 3);
  const Arrow = isAr ? ArrowLeft : ArrowRight;

  const body = (
    <>
      {routine.previewImages.length > 0 && (
        <div className="flex h-28 gap-px overflow-hidden bg-neutral-50" aria-hidden="true">
          {routine.previewImages.map((src, index) => (
            <div key={`${index}-${src}`} className="relative flex-1">
              <Image src={src} alt="" fill sizes="(max-width: 640px) 33vw, 130px" className="object-cover" />
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#007F75]">
          <span className="rounded-full bg-[#007F75]/10 px-2.5 py-1">
            {routine.target === 'hair' ? t('hub.hair') : t('hub.skin')}
          </span>
          <span className="inline-flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            {t('card.steps', { steps: routine.stepsCount })}
          </span>
        </div>

        <h3 className="mt-3 text-lg font-extrabold leading-snug text-[#2C2C2C]">{name}</h3>
        {intro && <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#2C2C2C]/75">{intro}</p>}

        {concerns.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {concerns.map((concern) => (
              <li key={concern.id} className="rounded-full bg-[#FAF7F2] px-2.5 py-1 text-xs font-semibold text-[#2C2C2C]/80">
                {localizedName(concern, locale)}
              </li>
            ))}
          </ul>
        )}

        {results && (
          <p className="mt-3 text-xs font-semibold text-[#2C2C2C]/70">
            {t('card.results')}: <span className="text-[#007F75]">{results}</span>
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div>
            <p className="text-[11px] font-semibold text-neutral-500">{t('card.total')}</p>
            <p className="text-lg font-black text-[#007F75]">{formatEgp(routine.totalPrice, locale)}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#007F75] transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
            {t('card.view')}
            <Arrow className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </div>
    </>
  );

  const cardClass =
    'group flex h-full flex-col overflow-hidden rounded-2xl border border-[#288880]/20 bg-white shadow-sm transition-shadow hover:shadow-md';

  // A routine without a slug has no page to open, so it is shown but not linked.
  return slug ? (
    <Link
      href={`/${locale}/routine/${slug}`}
      className={`${cardClass} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007F75]`}
    >
      {body}
    </Link>
  ) : (
    <div className={cardClass}>{body}</div>
  );
}
