'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { getFixedT } from '@/lib/i18n-helpers';
import { navigationProgress } from '@/lib/navigation-progress';

const SLOW_AFTER_MS = 10_000;

/** The thin bar at the top while a page is on its way, and a way out when that takes too long. */
export default function NavigationProgress() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const { active, id, href } = useSyncExternalStore(
    navigationProgress.subscribe,
    navigationProgress.get,
    navigationProgress.get,
  );
  // The navigation that has been running too long, by id, so a new one starts clean.
  const [slowId, setSlowId] = useState<number | null>(null);
  const lang = pathname?.startsWith('/en') ? 'en' : 'ar';
  const t = getFixedT(lang, 'common');

  useEffect(() => {
    navigationProgress.rendered(pathname ?? '/', search);
  }, [pathname, search]);

  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) navigationProgress.reset();
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setSlowId(id), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, [active, id]);

  if (!active) return null;

  return (
    <>
      <div
        role="progressbar"
        aria-label={t('navigationProgress.loading')}
        className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] bg-brand-mint"
      >
        <div key={id} className="nav-progress-fill h-full bg-brand" />
      </div>
      {slowId === id && (
        <div
          role="status"
          className="fixed inset-x-3 top-3 z-[100] mx-auto flex max-w-sm items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-3 shadow-lg"
        >
          <p className="min-w-0 flex-1 text-sm font-semibold text-brand-ink">{t('navigationProgress.slow')}</p>
          <button
            type="button"
            onClick={() => window.location.assign(href || window.location.href)}
            className="h-11 shrink-0 rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {t('navigationProgress.retry')}
          </button>
        </div>
      )}
    </>
  );
}
