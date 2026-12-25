'use client';

import React from 'react';
import Image from 'next/image';
import { useScrolledPast } from '@/hooks/useScrolledPast';
import { AnimatedCtaRing } from '../AnimatedCtaRing';
import { LandingStickyCta } from '../LandingStickyCta';
import { scrollToOrderSection, useOrderSectionInView } from '../useOrderSectionInView';
import { pick } from '../pick';
import type { Bilingual, LandingLang, LandingProductBase } from '../types';
import { intlLocaleFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';
import { isOrderable } from '@/lib/landing-offer';

const SHOW_AFTER_SCROLL_PX = 400;
const CTA_CLASS =
  'py-2.5 px-3 sm:px-5 rounded-xl font-extrabold text-[11px] sm:text-xs text-white bg-teal-700 hover:bg-teal-800 active:scale-[0.98] shadow-md shadow-teal-700/20 flex-shrink-0 whitespace-nowrap';
/** Inside a decorative ring the ring supplies the outline, so the button drops its own shadow. */
const CTA_IN_RING_CLASS =
  'relative z-10 cursor-pointer py-2.5 px-3 sm:px-5 rounded-[10px] font-extrabold text-[11px] sm:text-xs text-white bg-teal-700 hover:bg-teal-800 active:scale-[0.98] whitespace-nowrap';

interface LandingStickyBarProps {
  product: Pick<LandingProductBase, 'images' | 'nameAr' | 'nameEn' | 'price' | 'originalPrice' | 'listed' | 'inStock' | 'discountPercentage'>;
  lang: LandingLang;
  /** Short product name that fits next to the price. */
  shortName: Bilingual;
  fallbackImage: string;
  /** `contain` for packshots that must not be cropped. */
  imageFit?: 'cover' | 'contain';
  maximumFractionDigits?: number;
  /** Show the bar from the start instead of after the shopper scrolls down. */
  alwaysVisible?: boolean;
  /** Surrounds the call-to-action with an animated attention ring. */
  highlightCta?: boolean;
  /** For forms with quantity choices or codes, where the bar's unit price would not be the total. */
  hideOnForm?: boolean;
}

/**
 * Bottom bar with the price and an order button. On phones it appears once the shopper scrolls down;
 * on a sideways phone it is there from the start, because the page's own button is out of view.
 */
export function LandingStickyBar({
  product,
  lang,
  shortName,
  fallbackImage,
  imageFit = 'contain',
  maximumFractionDigits = 0,
  alwaysVisible = false,
  highlightCta = false,
  hideOnForm = false,
}: LandingStickyBarProps) {
  const formInView = useOrderSectionInView();
  const scrolledPastThreshold = useScrolledPast(SHOW_AFTER_SCROLL_PX);
  const isAr = lang === 'ar';

  if (!isOrderable(product) || (hideOnForm && formInView)) return null;
  const waitingForScroll = !alwaysVisible && !scrolledPastThreshold;

  const priceFmt = (value: number) =>
    new Intl.NumberFormat(intlLocaleFor(isAr), {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits,
    }).format(value);

  const cta = (
    <LandingStickyCta lang={lang} className={highlightCta ? CTA_IN_RING_CLASS : CTA_CLASS} />
  );

  return (
    <div className={`${waitingForScroll ? 'tall:hidden' : ''} fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-neutral-200/80 shadow-2xl py-2.5 px-3 sm:px-4 md:tall:hidden pb-[calc(0.625rem+env(safe-area-inset-bottom))]`}>
      <div className="flex items-center justify-between gap-2 sm:gap-3 max-w-md mx-auto">
        <button
          type="button"
          onClick={scrollToOrderSection}
          className="flex self-stretch items-center gap-2 min-w-0 flex-1 -my-2.5 py-2.5 text-start cursor-pointer"
        >
          <span className="block relative w-10 h-10 sm:w-11 sm:h-11 rounded-lg overflow-hidden border border-neutral-200 flex-shrink-0 bg-stone-50">
            <Image
              src={product.images[0]?.src || fallbackImage}
              alt={isAr ? product.nameAr : product.nameEn}
              fill
              className={imageFit === 'cover' ? 'object-cover' : 'object-contain p-1'}
              sizes="44px"
            />
          </span>
          <span className="block min-w-0 overflow-hidden">
            <span className="block text-[11px] sm:text-xs font-bold text-neutral-900 truncate">
              {pick(lang, shortName)}
            </span>
            <span className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-[13px] sm:text-sm font-black text-teal-800 whitespace-nowrap">
                {priceFmt(product.price)}
              </span>
              {product.discountPercentage > 0 && (
                <span className="text-[10px] sm:text-[11px] text-neutral-400 line-through whitespace-nowrap">
                  {priceFmt(product.originalPrice)}
                </span>
              )}
            </span>
          </span>
          <span className="sr-only">{getFixedT(lang, 'landingShared')('landingStickyCta.orderNowCod')}</span>
        </button>

        {highlightCta ? (
          <AnimatedCtaRing variant="sticky" className="flex-shrink-0">
            {cta}
          </AnimatedCtaRing>
        ) : (
          cta
        )}
      </div>
    </div>
  );
}

export default LandingStickyBar;
