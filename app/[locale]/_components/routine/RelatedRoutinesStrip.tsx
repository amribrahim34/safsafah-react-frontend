import Link from 'next/link';
import { getFixedT } from '@/lib/i18n-helpers';
import type { RoutineSummary } from '@/types/api/routine.types';
import RoutineCard from './RoutineCard';

interface RelatedRoutinesStripProps {
  routines: RoutineSummary[];
  /** The concern or type the routines are for, used in the heading. */
  name: string;
  locale: 'ar' | 'en';
}

/** "Routines for acne": a few routine cards under a heading, or nothing when there are none. */
export default function RelatedRoutinesStrip({ routines, name, locale }: RelatedRoutinesStripProps) {
  if (routines.length === 0) return null;
  const t = getFixedT(locale, 'routines');

  return (
    <section className="mt-10" aria-labelledby="related-routines-heading">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="related-routines-heading" className="text-xl font-extrabold text-[#2C2C2C] sm:text-2xl">
          {t('related.title', { name })}
        </h2>
        <Link href={`/${locale}/routines`} className="text-sm font-bold text-[#007F75] hover:underline">
          {t('related.viewAll')}
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {routines.map((routine) => (
          <RoutineCard key={routine.id} routine={routine} locale={locale} />
        ))}
      </div>
    </section>
  );
}
