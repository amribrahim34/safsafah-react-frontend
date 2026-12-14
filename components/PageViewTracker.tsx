'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { trackPageView } from '@/lib/analytics';

/**
 * Reports client-side route changes as `virtual_page_view` for the pixels in GTM.
 * The first page is counted by GTM's own page view trigger, so it is skipped here.
 */
export default function PageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // Comparing paths, not counting renders: StrictMode runs the effect twice on the first load.
  const lastPathRef = useRef<string | null>(null);

  useEffect(() => {
    const query = searchParams?.toString();
    const path = query ? `${pathname}?${query}` : pathname;
    const previous = lastPathRef.current;
    lastPathRef.current = path;
    if (previous !== null && previous !== path) trackPageView(path);
  }, [pathname, searchParams]);

  return null;
}
