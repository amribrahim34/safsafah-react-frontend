'use client';

import React, { useState } from 'react';
import { ShieldCheck, Lock, CheckCircle2, Heart } from 'lucide-react';
import { LandingGallery } from '@/components/landing/LandingGallery';
import { LandingHeroCtas } from '@/components/landing/LandingHeroCtas';
import { LandingReassuranceRow } from '@/components/landing/LandingReassuranceRow';
import { useLandingCartActions } from '@/components/landing/useLandingCartActions';
import { LandingPrice } from '@/components/landing/LandingPrice';
import { LandingStockBadge } from '@/components/landing/LandingStockBadge';
import type { LandingOffer } from '@/lib/landing-offer';
import type { LandingLang } from '@/components/landing/types';
import type { CicaplastProductData } from '../_types';
import { pick } from '@/components/landing/pick';
import { CICAPLAST_HERO_COPY } from '../_data/cicaplastHeroCopy';

interface CicaplastHeroProps {
  product: CicaplastProductData & LandingOffer;
  lang: LandingLang;
}

export const CicaplastHero: React.FC<CicaplastHeroProps> = ({
  product,
  lang,
}) => {

  const [isLiked, setIsLiked] = useState(false);
  const { isAdding, handleAddToCart, handleBuyNow, scrollToOrderForm } = useLandingCartActions(product, lang);

  const isAr = lang === 'ar';

  return (
    <section className="w-full py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-6 w-full lg:sticky lg:top-24">
            <LandingGallery
              images={product.images}
              lang={lang}
              badges={{ primary: { ar: 'بلسم فائق الترميم +B5', en: 'Ultra-Repairing Balm +B5' }, secondary: { ar: 'مفحوص جلدياً · 100 مل', en: 'Dermatologically Tested · 100ml' } }}
            />
          </div>

          {/* Right Column: Product Details & Purchase Controls */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {/* Top Bar: Brand & Stock Badge */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200/80 tracking-wide uppercase">
                LA ROCHE-POSAY · FRANCE
              </span>
              <LandingStockBadge offer={product} lang={lang} />
            </div>

            {/* Product Title & Tagline */}
            <div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-neutral-900 leading-tight">
                {isAr ? product.nameAr : product.nameEn}
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                {isAr ? product.taglineAr : product.taglineEn}
              </p>
            </div>

            {/* Safety Badges Strip */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(isAr ? product.safetyBadgesAr : product.safetyBadgesEn).map((badge, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-stone-100/80 text-neutral-700"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-700 flex-shrink-0" />
                  <span>{badge}</span>
                </span>
              ))}
            </div>

            {/* Price Box with Safsafah Brand Palette */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-teal-50/80 via-white to-stone-50 border border-teal-100 shadow-xs">
              <LandingPrice offer={product} lang={lang} showSavings />
              <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-teal-800">
                <Lock className="w-3.5 h-3.5 text-teal-700" />
                <span>
                  {pick(lang, CICAPLAST_HERO_COPY.fastShippingCashOnDelivery)}
                </span>
              </div>
            </div>

            {/* Quick Benefits Bullet Points */}
            <div className="space-y-2 py-1">
              {(isAr ? product.highlightsAr.slice(0, 4) : product.highlightsEn.slice(0, 4)).map(
                (item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-neutral-700">
                    <CheckCircle2 className="w-4 h-4 text-teal-700 flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                )
              )}
            </div>

            {/* Action CTAs: Order Now (COD) & Add to Cart */}
            <LandingHeroCtas
              lang={lang}
              isAdding={isAdding}
              onBuyNow={handleBuyNow}
              onAddToCart={handleAddToCart}
              onJumpToOrderForm={scrollToOrderForm}
              offer={product}
            />

            {/* Wishlist Button */}
            <button
              type="button"
              onClick={() => setIsLiked((p) => !p)}
              className="flex items-center gap-1.5 text-xs text-neutral-500 hover:text-red-500 transition-colors w-fit"
            >
              <Heart
                className={`w-4 h-4 transition-colors ${isLiked ? 'fill-red-500 text-red-500' : ''}`}
              />
              <span>{pick(lang, CICAPLAST_HERO_COPY.addToWishlist)}</span>
            </button>

            {/* Reassurance Grid */}
            <LandingReassuranceRow lang={lang} packaging={{ ar: 'تغليف محكم وآمن', en: 'Secure Packaging' }} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default CicaplastHero;
