'use client';

import React from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { LandingGallery } from '../LandingGallery';
import { LandingPrice } from '../LandingPrice';
import { LandingPriceNote } from '../LandingPriceNote';
import { LandingReassuranceRow } from '../LandingReassuranceRow';
import { LandingStockBadge } from '../LandingStockBadge';
import Stars from '@/components/ui/Stars';
import { LandingIcon, type LandingIconName } from '../LandingIcon';
import { useLandingCartActions } from '../useLandingCartActions';
import { pick } from '../pick';
import type { Bilingual, LandingLang, LandingProductBase } from '../types';
import { getFixedT } from '@/lib/i18n-helpers';
import { isOrderable } from '@/lib/landing-offer';

export interface LandingSalesHeroCopy {
  headline: Bilingual;
  lede: Bilingual;
  /** Three short reasons to buy, shown as a checklist under the price. */
  points: (Bilingual & { icon?: LandingIconName })[];
  badgePrimary: Bilingual;
  badgeSecondary: Bilingual;
  packaging: Bilingual;
}

interface LandingSalesHeroProps {
  product: LandingProductBase;
  lang: LandingLang;
  copy: LandingSalesHeroCopy;
  /** The marketplace average, linked to the reviews section. It is never our own rating. */
  rating?: { value: number; count: number; source: Bilingual };
}

/** Photos, the promise, the live price and one action: order with cash on delivery. */
export function LandingSalesHero({ product, lang, copy, rating }: LandingSalesHeroProps) {
  const t = getFixedT(lang, 'landingShared');
  const { handleBuyNow } = useLandingCartActions(product, lang);
  const orderable = isOrderable(product);

  return (
    <section className="w-full pt-2 pb-8 sm:pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 gap-5 lg:gap-12 items-start">
        <div className="lg:sticky lg:top-24">
          <LandingGallery
            images={product.images}
            lang={lang}
            badges={{ primary: copy.badgePrimary, secondary: copy.badgeSecondary }}
          />
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-[1.65rem] sm:text-2xl lg:text-4xl font-black leading-snug text-balance text-teal-900">
              {pick(lang, copy.headline)}
            </h1>
            <p className="mt-1.5 text-sm text-neutral-500">{lang === 'ar' ? product.nameAr : product.nameEn}</p>
            {rating && (
              <a
                href="#customer-reviews-section"
                className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-neutral-800 underline-offset-4 hover:underline"
              >
                <Stars rating={rating.value} size="sm" />
                <span>
                  <bdi>{rating.value.toFixed(1)}</bdi> {lang === 'ar' ? 'من' : 'from'}{' '}
                  <bdi>{rating.count.toLocaleString('en-US')}</bdi>{' '}
                  {lang === 'ar' ? 'تقييم على' : 'ratings on'} {pick(lang, rating.source)}
                </span>
              </a>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <LandingPrice offer={product} lang={lang} showSavings />
            <LandingStockBadge offer={product} lang={lang} />
          </div>

          {orderable ? (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full min-h-14 rounded-xl bg-teal-700 px-6 text-base sm:text-lg font-extrabold text-white hover:bg-teal-800 active:scale-[0.99] transition cursor-pointer"
              >
                {t('landingHeroCtas.orderNowCashOnDelivery')}
              </button>
              <LandingPriceNote lang={lang} />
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

          <p className="text-sm sm:text-base leading-relaxed text-neutral-700">{pick(lang, copy.lede)}</p>

          <ul className="space-y-2">
            {copy.points.map((point) => (
              <li key={point.en} className="flex items-start gap-2.5 text-sm sm:text-base font-bold text-neutral-800">
                {point.icon ? (
                  <LandingIcon name={point.icon} className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
                ) : (
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
                )}
                {pick(lang, point)}
              </li>
            ))}
          </ul>

          <LandingReassuranceRow lang={lang} packaging={copy.packaging} />
        </div>
      </div>
    </section>
  );
}

export default LandingSalesHero;
