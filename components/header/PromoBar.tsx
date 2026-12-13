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

  // Landing pages are where ad traffic comes to order; no banner competes with that. A code
  // from a promoter link still fills itself into their order form.
  if (isLandingPath(pathname)) return null;

  return (
    <div className="w-full h-9 overflow-hidden text-white text-sm bg-brand">
      {isClient ? <ScrollingPromo /> : <StaticPromo />}
    </div>
  );
}
