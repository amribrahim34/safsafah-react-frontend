'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useIsClient } from '@/hooks/useIsClient';
import { useLocale } from '@/lib/locale-navigation';
import { isLandingPath } from '@/lib/bottom-tabs';
import { getFixedT } from '@/lib/i18n-helpers';

/** The announcement, standing still. Shown on the server and until the scrolling version loads. */
function StaticPromo() {
  const text = getFixedT(useLocale(), 'home')('promo');
  return (
    <div className="py-2 h-9 text-center overflow-hidden whitespace-nowrap">
      <span className="mx-2">{text}</span>
    </div>
  );
}

// The scrolling version only exists after hydration, so its code is fetched separately instead of
// being part of every page's first load.
const ScrollingPromo = dynamic(() => import('./ScrollingPromo'), {
  ssr: false,
  loading: () => <StaticPromo />,
});

export default function PromoBar() {
  const pathname = usePathname();
  const isClient = useIsClient();

  // The landing-page order form has no promo-code field, so advertising a code there only
  // sends shoppers looking for somewhere to enter it.
  if (isLandingPath(pathname)) return null;

  return (
    <div className="w-full h-9 overflow-hidden text-white text-sm bg-brand">
      {isClient ? <ScrollingPromo /> : <StaticPromo />}
    </div>
  );
}
