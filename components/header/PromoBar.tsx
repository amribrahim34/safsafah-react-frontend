'use client';

import { useEffect, useState } from 'react';
import Marquee from 'react-fast-marquee';
import { usePathname } from 'next/navigation';
import { useLocale } from '@/lib/locale-navigation';
import { isLandingPath } from '@/lib/bottom-tabs';
import { getFixedT } from '@/lib/i18n-helpers';

export default function PromoBar() {
  const lang = useLocale();
  const pathname = usePathname();
  const tHome = getFixedT(lang, 'home');
  const promoText = tHome('promo');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // The landing-page order form has no promo-code field, so advertising a code there only
  // sends shoppers looking for somewhere to enter it.
  if (isLandingPath(pathname)) return null;

  return (
    <div className="w-full h-9 overflow-hidden text-white text-sm bg-brand">
      {mounted ? (
        <Marquee speed={40} gradient={false} loop={0} className="py-2 h-9">
          <span className="mx-2">{promoText}</span>
        </Marquee>
      ) : (
        <div className="py-2 h-9 text-center overflow-hidden whitespace-nowrap">
          <span className="mx-2">{promoText}</span>
        </div>
      )}
    </div>
  );
}
