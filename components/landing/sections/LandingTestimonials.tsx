import React from 'react';
import { CheckCircle, Quote } from 'lucide-react';
import Stars from '@/components/ui/Stars';
import { LandingSectionHeader } from './LandingSectionHeader';
import type { Bilingual, LandingLang, LandingReview } from '../types';
import { getFixedT } from '@/lib/i18n-helpers';

export interface LandingTestimonialsContent {
  eyebrow: Bilingual;
  title: Bilingual;
  /** Share of ratings per star count, in percent. Without it only the average is shown. */
  distribution?: { stars: number; percent: number }[];
  /** The site the ratings and reviews were collected on. Shown to shoppers: they are not ours. */
  source: Bilingual;
  /** Context shown under the reviews. */
  note?: Bilingual;
  /** Ratings from other sites, shown under the main average. Each counts every rating there. */
  alsoRated?: { source: Bilingual; rating: number; count: number }[];
  /** Names every site the reviews come from, for the notice above them. Defaults to `source`. */
  bannerSource?: Bilingual;
}

interface LandingTestimonialsProps {
  reviews: LandingReview[];
  lang: LandingLang;
  rating: number;
  ratingCount: number;
  content: LandingTestimonialsContent;
}

/** Rating summary plus a strip of customer reviews. */
export function LandingTestimonials({
  reviews,
  lang,
  rating,
  ratingCount,
  content,
}: LandingTestimonialsProps) {
  const isAr = lang === 'ar';
  const formattedCount = ratingCount.toLocaleString('en-US');
  const t = getFixedT(lang, 'landingShared');
  const source = isAr ? content.source.ar : content.source.en;
  const bannerSource = content.bannerSource ? (isAr ? content.bannerSource.ar : content.bannerSource.en) : source;

  return (
    <section className="py-14 bg-white border-t border-neutral-100" id="customer-reviews-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <LandingSectionHeader lang={lang} eyebrow={content.eyebrow} title={content.title} />

        <p className="mx-auto mb-4 max-w-3xl rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs sm:text-sm font-semibold text-amber-900">
          {t('landingTestimonials.fromSource', { source: bannerSource })}
        </p>

        <div
          className={`${content.distribution ? 'max-w-3xl' : 'max-w-sm'} mx-auto mb-10 rounded-3xl bg-stone-50/80 border border-neutral-200/80 p-5 sm:p-6 shadow-2xs`}
        >
          <div
            className={
              content.distribution ? 'grid grid-cols-1 sm:grid-cols-12 gap-5 items-center' : undefined
            }
          >
            <div
              className={
                content.distribution
                  ? 'sm:col-span-5 text-center sm:border-e border-neutral-200 sm:pe-5'
                  : 'text-center'
              }
            >
              <div className="text-4xl font-black text-neutral-900 tabular-nums" dir="ltr">
                {rating.toFixed(1)} <span className="text-lg font-bold text-neutral-400">/ 5</span>
              </div>
              <div className="mt-1.5 flex items-center justify-center">
                <Stars rating={rating} size="sm" />
              </div>
              <p className="mt-2 text-xs font-semibold text-neutral-600">
                {t('landingTestimonials.ratingsOnSource', { count: formattedCount, source })}
              </p>
              {content.alsoRated?.map((other) => (
                <p key={other.source.en} className="mt-1 text-xs font-semibold text-neutral-600">
                  <bdi className="tabular-nums">{other.rating.toFixed(1)} ★</bdi> ·{' '}
                  {t('landingTestimonials.ratingsOnSource', {
                    count: other.count.toLocaleString('en-US'),
                    source: isAr ? other.source.ar : other.source.en,
                  })}
                </p>
              ))}
            </div>

            {content.distribution && (
              <div className="sm:col-span-7 space-y-1.5">
                {content.distribution.map((row) => (
                  <div key={row.stars} className="flex items-center gap-2.5 text-xs">
                    <span
                      className="w-8 text-end font-bold text-neutral-700 tabular-nums shrink-0"
                      dir="ltr"
                    >
                      {row.stars} ★
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-neutral-200/80 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-teal-700"
                        style={{ width: `${row.percent}%` }}
                      />
                    </div>
                    <span
                      className="w-9 text-end font-semibold text-neutral-500 tabular-nums shrink-0"
                      dir="ltr"
                    >
                      {row.percent}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Horizontal snap strip on mobile, a grid from md up: two reviews are centred, more fill 3 columns. */}
        <div
          className={`flex overflow-x-auto snap-x snap-mandatory gap-4 pb-3 -mx-4 px-4 md:px-0 md:pb-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible ${
            reviews.length === 2 ? 'md:max-w-3xl md:mx-auto' : 'md:mx-0 lg:grid-cols-3'
          }`}
        >
          {reviews.map((review) => (
            <div
              key={review.id}
              className="min-w-[82vw] sm:min-w-[330px] md:min-w-0 snap-center bg-neutral-50/70 p-5 sm:p-6 rounded-3xl border border-neutral-100 hover:border-teal-200 transition-all duration-300 flex flex-col justify-between relative group"
            >
              <Quote className="w-8 h-8 text-teal-200/60 absolute top-5 end-5 -scale-x-100" />
              <div>
                <div className="mb-3">
                  <Stars rating={review.rating} size="sm" />
                </div>

                {review.highlightAr && (
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-100/70 text-teal-800 mb-2">
                    {isAr ? review.highlightAr : review.highlightEn}
                  </span>
                )}

                <h3 className="text-sm font-bold text-neutral-900 mb-2 leading-snug">
                  {isAr ? review.titleAr : review.titleEn}
                </h3>

                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  &ldquo;{isAr ? review.commentAr : review.commentEn}&rdquo;
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-neutral-200/60 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-bold text-neutral-900 flex items-center gap-1 truncate">
                    <span dir="auto">{isAr ? review.authorAr || review.author : review.author}</span>
                    {review.verified && (
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 fill-emerald-100 shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] text-neutral-400 truncate">
                    {isAr ? review.cityAr : review.cityEn} ·{' '}
                    {isAr ? review.date : review.dateEn || review.date}
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md shrink-0">
                  {t('landingTestimonials.verifiedWithSource', {
                    source: review.source ? (isAr ? review.source.ar : review.source.en) : source,
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>

        {content.note && (
          <p className="mx-auto mt-5 max-w-3xl text-center text-sm leading-relaxed text-neutral-600">
            {isAr ? content.note.ar : content.note.en}
          </p>
        )}
      </div>
    </section>
  );
}

export default LandingTestimonials;
