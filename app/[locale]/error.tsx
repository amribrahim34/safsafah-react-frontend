'use client';

import { logger } from '@/lib/logger';
import { useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { BRAND } from '@/content/brand';
import { dirFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

export default function LocaleError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const params = useParams();
  const locale = params?.locale === 'en' ? 'en' : 'ar';
  const isAr = locale === 'ar';
  const t = getFixedT(locale, 'common');

  useEffect(() => {
    logger.error('[LocaleError]', error);
  }, [error]);

  return (
    <main
      dir={dirFor(isAr)}
      className="min-h-[60vh] bg-white flex flex-col items-center justify-center px-4 py-16 text-center"
    >
      <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 mb-3">
        {t('error.temporaryErrorLoadingThisPage')}
      </h1>
      <p className="text-neutral-600 mb-8 max-w-md leading-relaxed">
        {t('error.weAreExperiencingATemporary')}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="px-6 py-3 rounded-2xl text-white text-sm font-semibold transition-opacity hover:opacity-90 cursor-pointer"
          style={{ backgroundColor: BRAND.primary }}
        >
          {t('error.tryAgain')}
        </button>
        <Link
          href={`/${locale}`}
          className="px-6 py-3 rounded-2xl text-sm font-semibold border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 transition-all"
        >
          {t('error.backToHome')}
        </Link>
      </div>
    </main>
  );
}
