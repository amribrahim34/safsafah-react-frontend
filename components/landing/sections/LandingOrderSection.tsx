'use client';

import React from 'react';
import { LandingGuestOrderForm } from '../LandingGuestOrderForm';
import type { Bilingual, LandingLang, LandingProductBase } from '../types';
import { isOrderable } from '@/lib/landing-offer';

interface LandingOrderSectionProps {
  product: Pick<LandingProductBase, 'id' | 'nameAr' | 'nameEn' | 'price' | 'originalPrice' | 'listed' | 'inStock' | 'discountPercentage'>;
  lang: LandingLang;
  /** How one unit is described on the order confirmation, e.g. "Tetra Glow 50g unit". */
  unitLabel: Bilingual;
  subtitle: Bilingual;
}

/** The express cash-on-delivery order form with this product's copy. */
export function LandingOrderSection({ product, lang, unitLabel, subtitle }: LandingOrderSectionProps) {
  // Nothing to order: the hero already says why.
  if (!isOrderable(product)) return null;

  return (
    <LandingGuestOrderForm
      product={{
        id: product.id,
        nameAr: product.nameAr,
        nameEn: product.nameEn,
        price: product.price,
        originalPrice: product.originalPrice,
        unitLabelAr: unitLabel.ar,
        unitLabelEn: unitLabel.en,
      }}
      lang={lang}
      titleAr="اطلبي الآن والدفع عند الاستلام"
      titleEn="Order Now with Cash on Delivery"
      subtitleAr={subtitle.ar}
      subtitleEn={subtitle.en}
    />
  );
}

export default LandingOrderSection;
