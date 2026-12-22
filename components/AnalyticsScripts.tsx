'use client';

import { useEffect } from 'react';
import { scheduleOnInteractionOrIdle } from '@/lib/deferred-trigger';
import { GTM_ID } from '@/lib/gtm';

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  __gtmStarted?: boolean;
};

/** How long after `load` GTM waits for a first interaction before loading anyway. */
const GTM_FALLBACK_DELAY_MS = 1500;

/**
 * Loads Google Tag Manager, the only tracking script in the code. GA4, Google Ads,
 * Meta Pixel and TikTok Pixel are tags inside the GTM container and read the events
 * that `lib/analytics.ts` pushes to `dataLayer`.
 *
 * The `gtm.js` start event is queued on mount so it comes before any shopper event,
 * while the script download waits for the first interaction or an idle timeout to keep
 * the page fast. Events pushed before the script arrives wait in `dataLayer`.
 */
export default function AnalyticsScripts() {
  useEffect(() => {
    if (!GTM_ID) return;
    const win = window as AnalyticsWindow;
    win.dataLayer = win.dataLayer || [];

    if (win.__gtmStarted) return;
    win.__gtmStarted = true;
    win.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

    return scheduleOnInteractionOrIdle(() => {
      const script = document.createElement('script');
      script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
      script.async = true;
      document.head.appendChild(script);
    }, GTM_FALLBACK_DELAY_MS);
  }, []);

  return null;
}
