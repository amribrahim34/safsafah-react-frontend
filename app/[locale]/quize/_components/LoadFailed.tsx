'use client';

import { useQuizText } from '../_hooks/useQuizText';

/** Part of the results did not load, even after the automatic retries. */
export default function LoadFailed({ offline, onRetry }: { offline: boolean; onRetry: () => void }) {
  const { t } = useQuizText();

  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center">
      <p className="text-sm font-medium text-red-800">{t(offline ? 'results.offline' : 'results.loadError')}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 inline-flex h-11 items-center rounded-xl bg-red-700 px-5 text-sm font-semibold text-white hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
      >
        {t('results.retry')}
      </button>
    </div>
  );
}
