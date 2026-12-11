'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

type TikTokWindow = Window & {
  ttq?: {
    page: () => void;
  };
};

export default function TikTokPixelPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    (window as TikTokWindow).ttq?.page();
  }, [pathname, searchParams]);

  return null;
}
