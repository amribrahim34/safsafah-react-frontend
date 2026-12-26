'use client';

import { useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import { getFixedT } from '@/lib/i18n-helpers';
import { navigationProgress } from '@/lib/navigation-progress';

const block = 'rounded-lg bg-neutral-100';

/** The shape of a page that is on its way. It keeps the top loading bar up while it shows. */
export default function PageSkeleton({ variant }: { variant: 'collection' | 'product' | 'quiz' }) {
  const lang = usePathname()?.startsWith('/en') ? 'en' : 'ar';
  const t = getFixedT(lang, 'common');

  useLayoutEffect(() => navigationProgress.holdSkeleton(), []);

  return (
    <main className="min-h-screen bg-white" role="status" aria-busy="true">
      <span className="sr-only">{t('navigationProgress.loading')}</span>
      <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
        {variant === 'collection' && (
          <div className="mx-auto max-w-7xl px-4 py-6">
            <div className="h-8 w-1/2 rounded-lg bg-neutral-200" />
            <div className={`mt-3 h-4 w-full max-w-xl ${block}`} />
            <div className={`mt-2 h-4 w-2/3 max-w-md ${block}`} />
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <div key={i}>
                  <div className="aspect-square rounded-xl bg-neutral-100" />
                  <div className={`mt-2 h-4 w-3/4 ${block}`} />
                  <div className={`mt-1.5 h-4 w-1/3 ${block}`} />
                </div>
              ))}
            </div>
          </div>
        )}
        {variant === 'product' && (
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:grid-cols-2">
            <div className="aspect-square rounded-2xl bg-neutral-100" />
            <div>
              <div className="h-7 w-full rounded-lg bg-neutral-200" />
              <div className="mt-2 h-7 w-2/3 rounded-lg bg-neutral-200" />
              <div className={`mt-4 h-9 w-32 ${block}`} />
              <div className="mt-4 h-12 w-full rounded-2xl bg-brand-mint" />
              <div className={`mt-6 h-4 w-full ${block}`} />
              <div className={`mt-2 h-4 w-full ${block}`} />
              <div className={`mt-2 h-4 w-3/4 ${block}`} />
            </div>
          </div>
        )}
        {variant === 'quiz' && (
          <div className="mx-auto max-w-2xl px-4 pt-6 pb-8 md:pt-10">
            <div className="h-8 w-3/4 rounded-lg bg-neutral-200" />
            <div className={`mt-3 h-4 w-full ${block}`} />
            <div className="mt-6 grid grid-cols-3 gap-2">
              {[0, 1, 2].map((i) => <div key={i} className="h-1.5 rounded-full bg-neutral-200" />)}
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => <div key={i} className="h-20 rounded-2xl bg-neutral-100" />)}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
