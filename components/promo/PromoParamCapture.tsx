'use client';

import { useEffect } from 'react';
import posthog from '@/lib/posthog-client';
import { setPendingPromo } from '@/lib/pending-promo';

/**
 * Promoter links look like https://safsafah.com/ar?promo=SARA10. Whatever page they land on,
 * the code is saved so the cart can apply it after the shopper signs in. Renders nothing.
 */
export default function PromoParamCapture() {
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get('promo');
    if (!raw) return;
    const code = setPendingPromo(raw);
    if (code) {
      posthog.capture('promo_link_opened', { promo_code: code, path: window.location.pathname });
    }
  }, []);

  return null;
}
