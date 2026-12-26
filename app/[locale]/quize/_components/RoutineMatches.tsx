'use client';

import Link from 'next/link';
import { getFixedT } from '@/lib/i18n-helpers';
import type { RoutineSummary } from '@/types/api/routine.types';
import RoutineCard from '@/app/[locale]/_components/routine/RoutineCard';
import type { QuizBranch } from '../_lib/quizState';
import { useQuizText } from '../_hooks/useQuizText';

/** Routines that fit the quiz answers, under the product matches. Nothing shows when there are none. */
export default function RoutineMatches({ routines, target }: { routines: RoutineSummary[]; target: QuizBranch }) {
  const { lang } = useQuizText();
  const t = getFixedT(lang, 'routines');

  if (routines.length === 0) return null;

  return (
    <section className="mt-8" aria-labelledby="quiz-routines-heading">
      <h3 id="quiz-routines-heading" className="text-xl font-bold text-brand-ink">
        {t('quiz.title')}
      </h3>
      <p className="mt-1 text-sm text-neutral-700">{t('quiz.subtitle')}</p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {routines.map((routine) => (
          <RoutineCard key={routine.id} routine={routine} locale={lang} />
        ))}
      </div>

      <Link
        href={`/${lang}/routines?target=${target}`}
        className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-brand underline-offset-4 hover:underline"
      >
        {t('quiz.viewAll')}
      </Link>
    </section>
  );
}
