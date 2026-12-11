'use client';

import React, { useState } from 'react';
import { ShieldCheck, Lock, CheckCircle2, Heart } from 'lucide-react';
import { LandingGallery } from '@/components/landing/LandingGallery';
import { LandingHeroCtas } from '@/components/landing/LandingHeroCtas';
import { LandingReassuranceRow } from '@/components/landing/LandingReassuranceRow';
import { useLandingCartActions } from '@/components/landing/useLandingCartActions';
import type { LandingLang } from '@/components/landing/types';
import { LandingCountdown } from '@/components/landing/LandingCountdown';
import type { BojAquaFreshProductData } from '../_types';
import { intlLocaleFor } from '@/lib/locale-codes';

interface BojHeroProps {
  product: BojAquaFreshProductData;
  lang: LandingLang;
}

export const BojHero: React.FC<BojHeroProps> = ({
  product,
  lang,
}) => {

  const [isLiked, setIsLiked] = useState(false);
  const { isAdding, handleAddToCart, handleBuyNow, scrollToOrderForm } = useLandingCartActions(product, lang);

  const isAr = lang === 'ar';
  const savings = product.originalPrice - product.price;

  const priceFmt = (val: number) =>
    new Intl.NumberFormat(intlLocaleFor(isAr), {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 0,
    }).format(val);

  return (
    <section className="w-full py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-6 w-full lg:sticky lg:top-24">
            <LandingGallery
              images={product.images}
              lang={lang}
              badges={{ primary: { ar: 'أكوا فريش · أرز + B5', en: 'Aqua-fresh · Rice + B5' }, secondary: { ar: 'SPF50+ PA++++ · 50 مل', en: 'SPF50+ PA++++ · 50ml' } }}
            />
          </div>

          {/* Right Column: Product Details & Purchase Controls */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {/* Top Bar: Brand & Live Stock Badge */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200/80 tracking-wide uppercase">
                BEAUTY OF JOSEON · KOREA
              </span>
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-xs font-bold text-emerald-800">
                  {isAr
                    ? `متوفر الآن (${product.stockCount} قطعة متبقية للشحن الفوري)`
                    : `In Stock (${product.stockCount} units left for instant dispatch)`}
                </span>
              </div>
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

            {/* Price Box */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-teal-50/80 via-white to-stone-50 border border-teal-100 shadow-xs">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-3xl sm:text-4xl font-black text-teal-800">
                  {priceFmt(product.price)}
                </span>
                <span className="text-base sm:text-lg text-neutral-400 line-through font-semibold">
                  {priceFmt(product.originalPrice)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold text-white bg-red-500 shadow-xs">
                  {isAr
                    ? `خصم ${product.discountPercentage}٪ (وفري ${savings} ج)`
                    : `Save ${product.discountPercentage}% (${savings} EGP off)`}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs font-semibold text-teal-800">
                <Lock className="w-3.5 h-3.5 text-teal-700" />
                <span>
                  {isAr
                    ? 'توصيل خلال 3 إلى 7 أيام والدفع عند الاستلام في جميع المحافظات'
                    : 'Delivery in 3–7 Days & Cash on Delivery Available Across Egypt'}
                </span>
              </div>
              <LandingCountdown lang={lang} />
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
              <span>{isAr ? 'أضف إلى المفضلة' : 'Add to Wishlist'}</span>
            </button>

            {/* Reassurance Grid */}
            <LandingReassuranceRow lang={lang} packaging={{ ar: 'إرجاع خلال 14 يومًا', en: '14-Day Returns' }} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default BojHero;
