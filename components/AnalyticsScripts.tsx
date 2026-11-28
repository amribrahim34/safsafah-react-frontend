'use client';

import { useEffect } from 'react';
import { scheduleOnInteractionOrIdle } from '@/lib/deferred-trigger';

interface AnalyticsScriptsProps {
  fbPixelId?: string;
}

const GTM_ID = 'GTM-PNDN4S2Z';
const GA_ID = 'G-XPJ4C7758M';
const ADS_ID = 'AW-18167280131';

type FbqFn = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  push?: (...args: unknown[]) => void;
  loaded?: boolean;
  version?: string;
  queue?: unknown[][];
};

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  fbq?: FbqFn;
  _fbq?: FbqFn;
};

function appendScript(src: string): void {
  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  document.head.appendChild(script);
}

/**
 * Defers downloading heavy third-party tag managers and pixels (GTM, GA4,
 * Google Ads, Meta Pixel) until the first user interaction or post-load idle
 * timeout while keeping `dataLayer`, `gtag`, and `fbq` queues active from mount.
 */
export default function AnalyticsScripts({ fbPixelId }: AnalyticsScriptsProps) {
  useEffect(() => {
    const win = window as AnalyticsWindow;
    const validFbPixelId = fbPixelId && fbPixelId !== 'undefined' ? fbPixelId : undefined;

    win.dataLayer = win.dataLayer || [];
    if (typeof win.gtag !== 'function') {
      // Google tag expects native `arguments` objects pushed to `dataLayer`, not rest arrays.
      win.gtag = function gtagStub() {
        // eslint-disable-next-line prefer-rest-params
        win.dataLayer?.push(arguments);
      };
    }

    if (validFbPixelId && !win.fbq) {
      const fbqStub: FbqFn = function fbqFn(...args: unknown[]) {
        if (fbqStub.callMethod) {
          fbqStub.callMethod(...args);
        } else {
          fbqStub.queue?.push(args);
        }
      };
      fbqStub.push = fbqStub;
      fbqStub.loaded = true;
      fbqStub.version = '2.0';
      fbqStub.queue = [];
      win.fbq = fbqStub;
      if (!win._fbq) {
        win._fbq = fbqStub;
      }
      win.fbq('init', validFbPixelId);
      win.fbq('track', 'PageView');
    }

    return scheduleOnInteractionOrIdle(() => {
      win.dataLayer = win.dataLayer || [];
      win.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      win.gtag?.('js', new Date());
      win.gtag?.('config', GA_ID);
      win.gtag?.('config', ADS_ID);

      appendScript(`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`);
      appendScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);

      if (validFbPixelId) {
        appendScript('https://connect.facebook.net/en_US/fbevents.js');
      }
    });
  }, [fbPixelId]);

  return null;
}
