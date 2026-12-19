'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { routinesService } from '@/lib/api';
import { getFixedT } from '@/lib/i18n-helpers';
import { logger } from '@/lib/logger';
import type { RoutineSummary } from '@/types/api/routine.types';
import RoutineCard from '@/app/[locale]/_components/routine/RoutineCard';
import { activeBranch, selectedConcernIds, selectedTypeId, type QuizFormData } from '../_lib/quizState';
import { useQuizText } from '../_hooks/useQuizText';

const MATCH_COUNT = 3;

/**
 * Routines that fit the quiz answers, under the product matches. Nothing is shown while they
 * load, when there are none, or when the request fails: routines are a bonus here, and the
 * product list above stays where it is either way.
 */
export default function RoutineMatches({ form }: { form: QuizFormData }) {
  const { lang } = useQuizText();
  const t = getFixedT(lang, 'routines');
  const [routines, setRoutines] = useState<RoutineSummary[]>([]);

  const typeId = selectedTypeId(form);
  const target = activeBranch(form);
  const concernKey = selectedConcernIds(form).join(',');

  useEffect(() => {
    if (typeId === null) return;
    let cancelled = false;

    routinesService
      .getRoutines({
        skinTypeIds: [typeId],
        skinConcernIds: concernKey ? concernKey.split(',').map(Number) : [],
        target,
        limit: MATCH_COUNT,
      })
      .then((list) => {
        if (!cancelled) setRoutines(list.filter((routine) => routine.stepsCount > 0));
      })
      .catch((err) => {
        logger.error('Failed to load quiz routines:', err);
        if (!cancelled) setRoutines([]);
      });

    return () => {
      cancelled = true;
    };
  }, [typeId, concernKey, target]);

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
