'use client';

import React, { useState } from "react";
import RatingBreakdown from "./RatingBreakdown";
import Reviews from "./Reviews";
import type { Product } from '@/types/models/product';
import type { BrandColors, LocalReview } from '../types';
import { getFixedT } from '@/lib/i18n-helpers';

interface ReviewsSectionProps {
  brand: BrandColors;
  lang: string;
  product: Product;
  reviews?: LocalReview[];
  isLoadingReviews?: boolean;
  defaultOpen?: boolean;
}

/**
 * ReviewsSection
 * Collapsible "Customer reviews" panel showing rating breakdown + review cards.
 */
export default function ReviewsSection({
  brand,
  lang,
  product,
  reviews = [],
  isLoadingReviews = false,
  defaultOpen = false,
}: ReviewsSectionProps) {
  const t = getFixedT(lang, 'productUi');
  const [open, setOpen] = useState(defaultOpen);

  const rating = product.averageRating ?? 0;
  const reviewCount = reviews.length || product.ratingCount || 0;

  // Hide the section only if we know for certain there are no reviews
  if (!isLoadingReviews && reviewCount === 0) return null;

  return (
    <section id="reviews" className="max-w-7xl mx-auto px-4 pb-8">
      <div className="rounded-3xl border border-neutral-200 p-4">
        {/* Header toggle */}
        <div className="flex items-center justify-between">
          <div className="font-bold text-lg">
            {t('reviewsSection.customerReviews')}
            {reviewCount > 0 && (
              <span className="ms-2 text-sm font-normal text-neutral-500">
                ({reviewCount})
              </span>
            )}
          </div>
          <button onClick={() => setOpen((v) => !v)} className="text-sm underline">
            {open
              ? t('reviewsSection.hide')
              : t('reviewsSection.showReviews')}
          </button>
        </div>

        {/* Content */}
        {open && (
          <div className="mt-4 grid md:grid-cols-3 gap-6">
            <div>
              <RatingBreakdown
                brand={brand}
                lang={lang}
                rating={rating}
                count={reviewCount}
                ratingDistribution={undefined}
              />
            </div>
            <div className="md:col-span-2">
              {isLoadingReviews ? (
                <div className="text-neutral-500 animate-pulse py-4">
                  {t('reviewsSection.loadingReviews')}
                </div>
              ) : (
                <Reviews brand={brand} lang={lang} reviews={reviews} />
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
