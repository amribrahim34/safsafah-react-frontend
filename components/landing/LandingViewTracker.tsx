'use client';

import { useEffect, useRef } from 'react';
import { trackViewItem, type AnalyticsProduct } from '@/lib/analytics';

/** `view_item` for a landing page, once per page view. Renders nothing. */
export function LandingViewTracker({ product }: { product: AnalyticsProduct }) {
  const trackedIdRef = useRef<number | string | null>(null);

  useEffect(() => {
    if (trackedIdRef.current === product.id) return;
    trackedIdRef.current = product.id;
    trackViewItem(product);
  }, [product]);

  return null;
}
