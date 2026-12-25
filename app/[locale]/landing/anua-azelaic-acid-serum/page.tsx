import React from 'react';
import { LandingPageShell } from '@/components/landing/LandingPageShell';
import { LandingBeforeAfter } from '@/components/landing/sections/LandingBeforeAfter';
import { LandingFaq } from '@/components/landing/sections/LandingFaq';
import { LandingFinalCta } from '@/components/landing/sections/LandingFinalCta';
import { LandingFitCheck } from '@/components/landing/sections/LandingFitCheck';
import { LandingHighlights } from '@/components/landing/sections/LandingHighlights';
import { LandingPosters } from '@/components/landing/sections/LandingPosters';
import { LandingIngredientsPanel } from '@/components/landing/sections/LandingIngredientsPanel';
import { LandingOrderSection } from '@/components/landing/sections/LandingOrderSection';
import { LandingSalesHero } from '@/components/landing/sections/LandingSalesHero';
import { LandingStickyBar } from '@/components/landing/sections/LandingStickyBar';
import { LandingTimeline } from '@/components/landing/sections/LandingTimeline';
import { LandingTestimonials } from '@/components/landing/sections/LandingTestimonials';
import { LandingTrustPromises } from '@/components/landing/sections/LandingTrustPromises';
import { LandingUsageSteps } from '@/components/landing/sections/LandingUsageSteps';
import { LandingVideos } from '@/components/landing/sections/LandingVideos';
import { getLandingProduct } from '@/lib/api/server/landing';
import {
  buildLandingMetadata,
  generateLandingStaticParams,
  resolveLandingLang,
  type LandingPageProps,
} from '@/lib/landing-seo';
import { isOrderable } from '@/lib/landing-offer';
import {
  ANUA_CREATOR_VIDEOS,
  ANUA_LANDING,
  BEFORE_AFTER_CONTENT,
  ANUA_VIDEOS,
  CREATOR_VIDEOS_COPY,
  FINAL_COPY,
  FIT_CONTENT,
  GREEN_THEME,
  HERO_COPY,
  HIGHLIGHTS_CONTENT,
  INGREDIENTS_CONTENT,
  TIMELINE_CONTENT,
  USAGE_CONTENT,
  VIDEOS_COPY,
  packImage,
} from './_data/anuaData';
import { ANUA_TESTIMONIALS, ANUA_REVIEWS, NOON_RATING, NOON_RATING_COUNT, NOON_SOURCE } from './_data/anuaReviews';

export const generateStaticParams = generateLandingStaticParams;

export function generateMetadata(props: LandingPageProps) {
  return buildLandingMetadata(ANUA_LANDING, props);
}

/**
 * The page ad traffic lands on. It has one job, an order, so like the Karseell page it has no
 * add-to-cart button and no related products to wander off to.
 */
export default async function AnuaAzelaicSerumLandingPage({ params }: LandingPageProps) {
  const lang = await resolveLandingLang(params);
  const product = await getLandingProduct(ANUA_LANDING.product);
  const pack = packImage(product);

  return (
    <LandingPageShell config={{ ...ANUA_LANDING, product }} lang={lang}>
      <div style={GREEN_THEME}>
        <LandingSalesHero
          product={product}
          lang={lang}
          copy={HERO_COPY}
          rating={{ value: NOON_RATING, count: NOON_RATING_COUNT, source: NOON_SOURCE }}
        />
        <LandingHighlights lang={lang} content={HIGHLIGHTS_CONTENT} />
        <LandingBeforeAfter lang={lang} content={BEFORE_AFTER_CONTENT} />
        {lang === 'ar' && (
          <LandingPosters
            posters={[
              { src: '/products/anua-azelaic-serum/poster-1.jpg', alt: 'سيروم أنوا أزيليك أسيد: بيهدّي الاحمرار، للحبوب وآثارها، ترطيب بالهيالورونيك، بدون عطر صناعي' },
              { src: '/products/anua-azelaic-serum/poster-2.jpg', alt: 'روتين سيروم أنوا في 3 خطوات: غسول وتونر، نقطة أو اتنين من السيروم، ثم مرطّب وواقي شمس الصبح' },
            ]}
          />
        )}
        <LandingFitCheck lang={lang} content={FIT_CONTENT} />
        <LandingIngredientsPanel lang={lang} content={INGREDIENTS_CONTENT} />
        <LandingUsageSteps lang={lang} content={USAGE_CONTENT} />
        <LandingTimeline lang={lang} content={TIMELINE_CONTENT} />
        <LandingVideos
          lang={lang}
          title={CREATOR_VIDEOS_COPY.title}
          note={CREATOR_VIDEOS_COPY.note}
          videos={ANUA_CREATOR_VIDEOS}
        />
        <LandingVideos lang={lang} title={VIDEOS_COPY.title} note={VIDEOS_COPY.note} videos={ANUA_VIDEOS} />
        <LandingTestimonials
          reviews={ANUA_REVIEWS}
          lang={lang}
          rating={NOON_RATING}
          ratingCount={NOON_RATING_COUNT}
          content={ANUA_TESTIMONIALS}
        />
        <LandingTrustPromises lang={lang} />
        <LandingOrderSection
          product={product}
          lang={lang}
          unitLabel={{ ar: 'سيروم 30 مل', en: '30 ml serum' }}
          subtitle={{
            ar: 'اكتبي بياناتك وهنوصّلك الطلب لحد البيت خلال 3 إلى 7 أيام. الدفع لما يوصلك.',
            en: 'Leave your details and we will deliver to your door in 3 to 7 days. Pay when it arrives.',
          }}
          packaging={HERO_COPY.packaging}
        />
        <LandingFaq
          faqs={product.faqs}
          lang={lang}
          title={{ ar: 'قبل ما تطلبي', en: 'Before you order' }}
          openFirst
        />
        {isOrderable(product) && (
          <LandingFinalCta lang={lang} image={pack} title={FINAL_COPY.title} body={FINAL_COPY.body} />
        )}
        <LandingStickyBar
          product={{ ...product, images: [pack] }}
          lang={lang}
          shortName={{ ar: 'سيروم أنوا أزيليك', en: 'Anua Azelaic Serum' }}
          fallbackImage={pack.src}
          hideOnForm
        />
      </div>
    </LandingPageShell>
  );
}
