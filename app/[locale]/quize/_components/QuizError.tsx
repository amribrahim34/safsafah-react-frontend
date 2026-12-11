'use client';

import { AlertCircle } from 'lucide-react';
import { useQuizText } from '../_hooks/useQuizText';

interface QuizErrorProps {
  onRetry: () => void;
}

/** The questions could not be loaded. The cause is logged; the shopper gets a plain message and a retry. */
export default function QuizError({ onRetry }: QuizErrorProps) {
  const { t } = useQuizText();

  return (
    <div role="alert" className="flex flex-col items-center px-4 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-700">
        <AlertCircle aria-hidden="true" className="h-7 w-7" />
      </div>
      <h2 className="mb-1 text-lg font-bold text-brand-ink">{t('error.title')}</h2>
      <p className="mb-6 max-w-sm text-sm text-neutral-700">{t('error.description')}</p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex h-12 items-center rounded-xl bg-brand px-6 font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {t('error.retry')}
      </button>
    </div>
  );
}
