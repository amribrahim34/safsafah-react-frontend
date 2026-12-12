'use client';

import React, { useState } from 'react';
import { CheckCircle2, Heart } from 'lucide-react';
import { LandingGallery } from '@/components/landing/LandingGallery';
import { LandingHeroCtas } from '@/components/landing/LandingHeroCtas';
import { LandingReassuranceRow } from '@/components/landing/LandingReassuranceRow';
import { useLandingCartActions } from '@/components/landing/useLandingCartActions';
import { LandingPrice } from '@/components/landing/LandingPrice';
import { LandingStockBadge } from '@/components/landing/LandingStockBadge';
import type { LandingOffer } from '@/lib/landing-offer';
import type { LandingLang } from '@/components/landing/types';
import type { TetraGlowProductData } from '../_types';
import { pick } from '@/components/landing/pick';
import { TETRA_GLOW_HERO_COPY } from '../_data/tetraGlowHeroCopy';

interface TetraGlowHeroProps {
  product: TetraGlowProductData & LandingOffer;
  lang: LandingLang;
}

export const TetraGlowHero: React.FC<TetraGlowHeroProps> = ({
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
          {/* Left Column: Gallery View */}
          <div className="lg:col-span-6 w-full lg:sticky lg:top-24">
            <LandingGallery
              images={product.images}
              lang={lang}
              badges={{ primary: { ar: 'تركيبة مخصصة للمناطق الحساسة', en: 'Sensitive Zone Safe' }, secondary: { ar: 'مفحوص جلدياً · 50 جم', en: 'Dermatologically Tested · 50g' } }}
            />
          </div>

          {/* Right Column: Product Info & Action Buttons */}
          <div className="lg:col-span-6 w-full flex flex-col space-y-4 sm:space-y-5">
            {/* Top Pill & Wishlist */}
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-50 text-teal-700 border border-teal-200/60">
                  {pick(lang, TETRA_GLOW_HERO_COPY.exclusiveTetraGlow)}
                </span>
                <span className="text-xs text-neutral-400 font-medium">
                  {product.size}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsLiked(!isLiked)}
                className={`p-2 rounded-full border transition-all ${
                  isLiked
                    ? 'border-red-200 bg-red-50 text-red-500'
                    : 'border-neutral-200 text-neutral-400 hover:text-neutral-700 hover:border-neutral-300'
                }`}
                aria-label={pick(lang, TETRA_GLOW_HERO_COPY.addToWishlist)}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500' : ''}`} />
              </button>
            </div>

            {/* Title & Tagline */}
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-neutral-900 leading-tight">
                {isAr ? product.nameAr : product.nameEn}
              </h1>
              <p className="mt-2 text-xs sm:text-sm md:text-base text-neutral-600 leading-relaxed font-normal">
                {isAr ? product.taglineAr : product.taglineEn}
              </p>
            </div>

            {/* Pricing Card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-teal-50/50 via-white to-stone-50 border border-teal-100/70 shadow-xs">
              <LandingPrice offer={product} lang={lang} showSavings />

              {/* Availability */}
              <div className="mt-3 pt-2.5 border-t border-teal-100/50 flex items-center justify-between text-[11px] sm:text-xs">
                <LandingStockBadge offer={product} lang={lang} />
                <span className="text-neutral-500 hidden sm:inline">
                  {pick(lang, TETRA_GLOW_HERO_COPY.cashOnDeliveryAvailable)}
                </span>
              </div>
            </div>

            {/* Quick Benefits Bullet Points */}
            <div className="space-y-1.5 py-1">
              {(isAr ? product.highlightsAr.slice(0, 3) : product.highlightsEn.slice(0, 3)).map(
                (item, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-neutral-700">
                    <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                )
              )}
            </div>

            {/* ACTION BUTTONS: BUY NOW & ADD TO CART */}
            <LandingHeroCtas
              lang={lang}
              isAdding={isAdding}
              onBuyNow={handleBuyNow}
              onAddToCart={handleAddToCart}
              onJumpToOrderForm={scrollToOrderForm}
              offer={product}
            />

            {/* Reassurance Grid */}
            <LandingReassuranceRow lang={lang} packaging={{ ar: 'تغليف سري محكم', en: 'Discreet Package' }} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default TetraGlowHero;
