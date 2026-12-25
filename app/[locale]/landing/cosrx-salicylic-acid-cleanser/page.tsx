import React from 'react';
import { LandingPageShell } from '@/components/landing/LandingPageShell';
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
  COSRX_CREATOR_VIDEOS,
  COSRX_LANDING,
  COSRX_VIDEOS,
  CREATOR_VIDEOS_COPY,
  FINAL_COPY,
  FIT_CONTENT,
  HERO_COPY,
  HIGHLIGHTS_CONTENT,
  INGREDIENTS_CONTENT,
  RED_THEME,
  TIMELINE_CONTENT,
  USAGE_CONTENT,
  VIDEOS_COPY,
  packImage,
} from './_data/cosrxData';
import { COSRX_TESTIMONIALS, COSRX_REVIEWS, NOON_RATING, NOON_RATING_COUNT, NOON_SOURCE } from './_data/cosrxReviews';

export const generateStaticParams = generateLandingStaticParams;

export function generateMetadata(props: LandingPageProps) {
  return buildLandingMetadata(COSRX_LANDING, props);
}

/**
 * The page ad traffic lands on. It has one job, an order, so like the Karseell page it has no
 * add-to-cart button and no related products to wander off to.
 */
export default async function CosrxSalicylicCleanserLandingPage({ params }: LandingPageProps) {
  const lang = await resolveLandingLang(params);
  const product = await getLandingProduct(COSRX_LANDING.product);
  const pack = packImage(product);

  return (
    <LandingPageShell config={{ ...COSRX_LANDING, product }} lang={lang}>
      <div style={RED_THEME}>
        <LandingSalesHero
          product={product}
          lang={lang}
          copy={HERO_COPY}
          rating={{ value: NOON_RATING, count: NOON_RATING_COUNT, source: NOON_SOURCE }}
        />
        <LandingHighlights lang={lang} content={HIGHLIGHTS_CONTENT} />
        {lang === 'ar' && (
          <LandingPosters
            posters={[
              { src: '/products/cosrx-salicylic-cleanser/poster-1.jpg', alt: 'غسول كوزركس بالساليسيليك: مسام أنضف ودهون أقل، للبشرة الدهنية والمختلطة، للحبوب والرؤوس السوداء' },
              { src: '/products/cosrx-salicylic-cleanser/poster-2.jpg', alt: 'رغوة غسول كوزركس: غسول يومي بـ 0.5% ساليسيليك أسيد' },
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
          videos={COSRX_CREATOR_VIDEOS}
        />
        <LandingVideos lang={lang} title={VIDEOS_COPY.title} note={VIDEOS_COPY.note} videos={COSRX_VIDEOS} />
        <LandingTestimonials
          reviews={COSRX_REVIEWS}
          lang={lang}
          rating={NOON_RATING}
          ratingCount={NOON_RATING_COUNT}
          content={COSRX_TESTIMONIALS}
        />
        <LandingTrustPromises lang={lang} />
        <LandingOrderSection
          product={product}
          lang={lang}
          unitLabel={{ ar: 'غسول 150 مل', en: '150 ml cleanser' }}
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
          shortName={{ ar: 'غسول كوزركس ساليسيليك', en: 'COSRX Salicylic Cleanser' }}
          fallbackImage={pack.src}
          hideOnForm
        />
      </div>
    </LandingPageShell>
  );
}
