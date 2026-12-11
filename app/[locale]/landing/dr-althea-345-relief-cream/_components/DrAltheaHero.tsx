'use client';

import React, { useState } from 'react';
import { ShieldCheck, Lock, Heart } from 'lucide-react';
import { LandingGallery } from '@/components/landing/LandingGallery';
import { LandingHeroCtas } from '@/components/landing/LandingHeroCtas';
import { LandingReassuranceRow } from '@/components/landing/LandingReassuranceRow';
import { useLandingCartActions } from '@/components/landing/useLandingCartActions';
import type { LandingLang } from '@/components/landing/types';
import { LandingCountdown } from '@/components/landing/LandingCountdown';
import Stars from '@/components/ui/Stars';
import type { DrAlthea345ProductData } from '../_types';
import { intlLocaleFor } from '@/lib/locale-codes';

interface DrAltheaHeroProps {
  product: DrAlthea345ProductData;
  lang: LandingLang;
}

export const DrAltheaHero: React.FC<DrAltheaHeroProps> = ({
  product,
  lang,
}) => {

  const [isLiked, setIsLiked] = useState(false);
  const { isAdding, handleAddToCart, handleBuyNow, scrollToOrderForm } = useLandingCartActions(product, lang);

  const isAr = lang === 'ar';

  const priceFmt = (val: number) =>
    new Intl.NumberFormat(intlLocaleFor(isAr), {
      style: 'currency',
      currency: 'EGP',
      maximumFractionDigits: 1,
    }).format(val);

  const scrollToReviews = () => {
    const target = document.getElementById('customer-reviews-section');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const formattedRating = product.rating.toFixed(1);
  const formattedReviewCount = product.ratingCount.toLocaleString('en-US');

  return (
    <section className="w-full py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-6 w-full lg:sticky lg:top-24">
            <LandingGallery
              images={product.images}
              lang={lang}
              badges={{ primary: { ar: 'تركيبة 3-4-5 المهدئة', en: '3-4-5 Relief Formula' }, secondary: { ar: 'خالٍ من الزيوت العطرية · 50 مل', en: 'Essential-Oil-Free · 50ml' } }}
            />
          </div>

          {/* Right Column: Product Details & Purchase Controls */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            {/* Top Bar: Brand & Stock Badge */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200/80 tracking-wide uppercase">
                DR. ALTHEA · PRO LAB KOREA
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

            {/* Product Title, Top Rating Summary & Tagline */}
            <div>
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-neutral-900 leading-tight">
                {isAr ? product.nameAr : product.nameEn}
              </h1>

              <button
                type="button"
                onClick={scrollToReviews}
                className="mt-2.5 inline-flex items-center gap-2 text-xs sm:text-sm text-neutral-600 hover:text-neutral-900 transition-colors cursor-pointer group w-fit"
                aria-label={
                  isAr
                    ? `التقييم ${formattedRating} من 5 بناءً على ${formattedReviewCount} تقييم`
                    : `Rated ${formattedRating} out of 5 from ${formattedReviewCount} reviews`
                }
              >
                <Stars rating={product.rating} size="sm" />
                <span className="font-bold text-neutral-900 tabular-nums" dir="ltr">
                  {formattedRating}
                </span>
                <span className="text-neutral-300" aria-hidden="true">
                  ·
                </span>
                <span className="font-medium text-neutral-600 group-hover:text-teal-800 underline decoration-neutral-300 group-hover:decoration-teal-600 underline-offset-2 transition-colors">
                  {isAr
                    ? `${formattedReviewCount} تقييم`
                    : `${formattedReviewCount} reviews`}
                </span>
              </button>

              <p className="mt-2.5 text-xs sm:text-sm text-neutral-600 leading-relaxed">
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

            {/* Price Box + Countdown */}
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
                    ? `خصم ${product.discountPercentage}٪`
                    : `Save ${product.discountPercentage}%`}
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

            {/* Action CTAs: Order Now (COD) & Add to Cart */}
            <LandingHeroCtas
              lang={lang}
              isAdding={isAdding}
              onBuyNow={handleBuyNow}
              onAddToCart={handleAddToCart}
              onJumpToOrderForm={scrollToOrderForm}
              highlightBuyNow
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

export default DrAltheaHero;
