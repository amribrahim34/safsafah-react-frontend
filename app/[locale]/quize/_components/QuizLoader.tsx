'use client';

import { useQuizText } from '../_hooks/useQuizText';

/** A placeholder shaped like the first step, so nothing jumps when the questions arrive. */
export default function QuizLoader() {
  const { t } = useQuizText();

  return (
    <div role="status" aria-busy="true" className="animate-pulse">
      <span className="sr-only">{t('loader.message')}</span>
      <div className="mb-6 grid grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <div className="h-1.5 rounded-full bg-neutral-200" />
            <div className="mt-2 h-3 w-16 rounded bg-neutral-200" />
          </div>
        ))}
      </div>
      <div className="mb-2 h-7 w-3/4 rounded bg-neutral-200" />
      <div className="mb-5 h-4 w-1/2 rounded bg-neutral-200" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-2xl bg-neutral-100" />
        ))}
      </div>
    </div>
  );
}
