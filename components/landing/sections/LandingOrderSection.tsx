'use client';

import React from 'react';
import { LandingGuestOrderForm } from '../LandingGuestOrderForm';
import type { Bilingual, LandingBundle, LandingLang, LandingProductBase } from '../types';
import { isOrderable } from '@/lib/landing-offer';

interface LandingOrderSectionProps {
  product: Pick<LandingProductBase, 'id' | 'nameAr' | 'nameEn' | 'price' | 'originalPrice' | 'listed' | 'inStock' | 'discountPercentage'> & {
    /** Sent with the purchase event so it matches the product feed. */
    sku?: string;
    brand?: string;
  };
  lang: LandingLang;
  /** How one unit is described on the order confirmation, e.g. "Tetra Glow 50g unit". */
  unitLabel: Bilingual;
  subtitle: Bilingual;
  /** Quantity choices. Without them the form orders one unit. */
  bundles?: Record<1 | 2 | 3, LandingBundle>;
  packaging?: Bilingual;
}

/** The express cash-on-delivery order form with this product's copy. */
export function LandingOrderSection({ product, lang, unitLabel, subtitle, bundles, packaging }: LandingOrderSectionProps) {
  // Nothing to order: the hero already says why.
  if (!isOrderable(product)) return null;

  return (
    <LandingGuestOrderForm
      product={{
        id: product.id,
        sku: product.sku,
        brand: product.brand,
        nameAr: product.nameAr,
        nameEn: product.nameEn,
        price: product.price,
        originalPrice: product.originalPrice,
        unitLabelAr: unitLabel.ar,
        unitLabelEn: unitLabel.en,
      }}
      lang={lang}
      bundles={bundles}
      packaging={packaging}
      titleAr="اطلبي الآن والدفع عند الاستلام"
      titleEn="Order Now with Cash on Delivery"
      subtitleAr={subtitle.ar}
      subtitleEn={subtitle.en}
    />
  );
}

export default LandingOrderSection;
