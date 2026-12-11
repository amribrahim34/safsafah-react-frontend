'use client';

import React from 'react';
import { ShoppingCart, Zap } from 'lucide-react';
import { AnimatedCtaRing } from './AnimatedCtaRing';
import { LandingPriceNote } from './LandingPriceNote';
import type { LandingLang } from './types';

interface LandingHeroCtasProps {
  lang: LandingLang;
  isAdding: boolean;
  onBuyNow: () => void;
  onAddToCart: () => void;
  onJumpToOrderForm: () => void;
  /** Draws attention to the main button with an animated ring and shine. */
  highlightBuyNow?: boolean;
}

/** Buy now (cash on delivery), add to cart and "jump to the form" buttons of a landing hero. */
export function LandingHeroCtas({
  lang,
  isAdding,
  onBuyNow,
  onAddToCart,
  onJumpToOrderForm,
  highlightBuyNow = false,
}: LandingHeroCtasProps) {
  const isAr = lang === 'ar';
  const buyLabel = isAr ? 'اطلبي الآن (دفع عند الاستلام)' : 'Order Now (Cash on Delivery)';

  return (
    <div className="space-y-3 pt-2">
      {highlightBuyNow ? (
        <AnimatedCtaRing variant="hero">
          <button
            type="button"
            onClick={onBuyNow}
            disabled={isAdding}
            className="relative z-10 w-full py-3.5 px-6 rounded-[13px] font-extrabold text-sm sm:text-base text-white bg-gradient-to-r from-teal-700 via-teal-600 to-teal-700 hover:from-teal-800 hover:via-teal-700 hover:to-teal-800 active:scale-[0.98] transition-all text-center flex items-center justify-center gap-2 disabled:opacity-60 overflow-hidden cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            />
            <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-amber-300 text-amber-300 animate-pulse motion-reduce:animate-none" />
            <span>{buyLabel}</span>
          </button>
        </AnimatedCtaRing>
      ) : (
        <button
          type="button"
          onClick={onBuyNow}
          disabled={isAdding}
          className="w-full py-3.5 px-6 rounded-xl font-extrabold text-sm sm:text-base text-white bg-teal-700 hover:bg-teal-800 active:scale-[0.98] shadow-md shadow-teal-700/20 transition-all text-center flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-white text-white" />
          <span>{buyLabel}</span>
        </button>
      )}

      <LandingPriceNote lang={lang} />

      <button
        type="button"
        onClick={onAddToCart}
        disabled={isAdding}
        className="w-full py-3.5 px-5 rounded-xl font-bold text-sm sm:text-base text-teal-800 bg-teal-50 hover:bg-teal-100/80 active:scale-[0.98] border border-teal-200 transition-all flex items-center justify-center gap-2 shadow-xs disabled:opacity-60"
      >
        <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-teal-700" />
        <span>
          {isAdding
            ? isAr
              ? 'جاري الإضافة...'
              : 'Adding to cart...'
            : isAr
              ? 'أضف إلى السلة'
              : 'Add to Cart'}
        </span>
      </button>

      <div className="pt-1 text-center">
        <button
          type="button"
          onClick={onJumpToOrderForm}
          className="text-xs sm:text-sm font-semibold text-neutral-600 hover:text-teal-700 underline transition-colors"
        >
          {isAr
            ? 'أو اطلبي بالدفع عند الاستلام السريع من هذه الصفحة مباشرة ↓'
            : 'Or order directly with Express Cash on Delivery below ↓'}
        </button>
      </div>
    </div>
  );
}

export default LandingHeroCtas;
