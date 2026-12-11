'use client';

import Marquee from 'react-fast-marquee';
import { useLocale } from '@/lib/locale-navigation';
import { getFixedT } from '@/lib/i18n-helpers';

/** The announcement as a marquee. Loaded lazily by PromoBar. */
export default function ScrollingPromo() {
  const text = getFixedT(useLocale(), 'home')('promo');
  return (
    <Marquee speed={40} gradient={false} loop={0} className="py-2 h-9">
      <span className="mx-2">{text}</span>
    </Marquee>
  );
}
