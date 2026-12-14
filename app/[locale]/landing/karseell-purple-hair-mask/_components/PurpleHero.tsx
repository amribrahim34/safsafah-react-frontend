'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { LandingGallery } from '@/components/landing/LandingGallery';
import { LandingPrice } from '@/components/landing/LandingPrice';
import { LandingPriceNote } from '@/components/landing/LandingPriceNote';
import { LandingReassuranceRow } from '@/components/landing/LandingReassuranceRow';
import { LandingStockBadge } from '@/components/landing/LandingStockBadge';
import { useLandingCartActions } from '@/components/landing/useLandingCartActions';
import { pick } from '@/components/landing/pick';
import Stars from '@/components/ui/Stars';
import { calculateShipping, type LandingLang } from '@/components/landing/types';
import { trackViewItem } from '@/lib/analytics';
import { getFixedT } from '@/lib/i18n-helpers';
import { isOrderable, type LandingOffer } from '@/lib/landing-offer';
import type { KARSEELL_PRODUCT } from '../_data/karseellData';
import { HERO_COPY, HERO_RATING } from '../_data/karseellCopy';
import { NOON_RATING, NOON_RATING_COUNT } from '../_data/karseellReviews';

interface PurpleHeroProps {
  product: typeof KARSEELL_PRODUCT & LandingOffer;
  lang: LandingLang;
}

/** Photos, the promise, the live price and one action: order with cash on delivery. */
export function PurpleHero({ product, lang }: PurpleHeroProps) {
  const t = getFixedT(lang, 'landingShared');
  const { handleBuyNow } = useLandingCartActions(product, lang);
  const { id, sku, brand, nameAr, nameEn, price, listed } = product;
  const twoJarsShipFree = calculateShipping(price) > 0 && calculateShipping(price * 2) === 0;

  // The ad platforms build their retargeting audiences from this event.
  useEffect(() => {
    if (listed) trackViewItem({ id, sku, brand, nameAr, nameEn, price });
  }, [id, sku, brand, nameAr, nameEn, price, listed]);

  return (
    <section className="w-full pt-2 pb-8 sm:pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-12 items-start">
        <div className="lg:sticky lg:top-24">
          <LandingGallery
            images={product.images}
            lang={lang}
            badges={{ primary: HERO_COPY.badgePrimary, secondary: HERO_COPY.badgeSecondary }}
          />
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-[1.65rem] sm:text-4xl font-black leading-snug text-balance text-teal-900">
              {pick(lang, HERO_COPY.headline)}
            </h1>
            <p className="mt-1.5 text-sm text-neutral-500">{lang === 'ar' ? nameAr : nameEn}</p>
            <a
              href="#customer-reviews-section"
              className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-neutral-800 underline-offset-4 hover:underline"
            >
              <Stars rating={NOON_RATING} size="sm" />
              <span>
                <bdi>{NOON_RATING}</bdi> {pick(lang, HERO_RATING.from)} <bdi>{NOON_RATING_COUNT}</bdi> {pick(lang, HERO_RATING.label)}
              </span>
            </a>
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <LandingPrice offer={product} lang={lang} showSavings />
            <LandingStockBadge offer={product} lang={lang} />
          </div>

          {isOrderable(product) ? (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full min-h-14 rounded-xl bg-teal-700 px-6 text-base sm:text-lg font-extrabold text-white hover:bg-teal-800 active:scale-[0.99] transition cursor-pointer"
              >
                {t('landingHeroCtas.orderNowCashOnDelivery')}
              </button>
              <LandingPriceNote lang={lang} />
              {twoJarsShipFree && (
                <p className="text-center text-sm font-bold text-teal-700">{pick(lang, HERO_COPY.twoJars)}</p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <p className="rounded-xl bg-stone-100 px-4 py-3 text-center text-sm font-bold text-neutral-700">
                {product.listed ? t('landingOffer.outOfStockNotice') : t('landingOffer.unavailableNotice')}
              </p>
              <Link
                href={`/${lang}/catalog`}
                className="flex w-full items-center justify-center rounded-xl bg-teal-700 px-6 py-3.5 font-extrabold text-white hover:bg-teal-800"
              >
                {t('landingOffer.browseProducts')}
              </Link>
            </div>
          )}

          <p className="text-sm sm:text-base leading-relaxed text-neutral-700">{pick(lang, HERO_COPY.lede)}</p>

          <LandingReassuranceRow lang={lang} packaging={HERO_COPY.packaging} />
        </div>
      </div>
    </section>
  );
}
