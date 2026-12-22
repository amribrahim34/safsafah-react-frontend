import React from 'react';
import { LandingPageShell } from '@/components/landing/LandingPageShell';
import { LandingFaq } from '@/components/landing/sections/LandingFaq';
import { LandingFinalCta } from '@/components/landing/sections/LandingFinalCta';
import { LandingFitCheck } from '@/components/landing/sections/LandingFitCheck';
import { LandingIngredientsPanel } from '@/components/landing/sections/LandingIngredientsPanel';
import { LandingOrderSection } from '@/components/landing/sections/LandingOrderSection';
import { LandingSalesHero } from '@/components/landing/sections/LandingSalesHero';
import { LandingStickyBar } from '@/components/landing/sections/LandingStickyBar';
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
  GREEN_THEME,
  ARAB_CREATOR_VIDEOS,
  ARAB_VIDEOS_COPY,
  FINAL_COPY,
  FIT_CONTENT,
  HERO_COPY,
  INGREDIENTS_CONTENT,
  BIODERMA_LANDING,
  BIODERMA_VIDEOS,
  USAGE_CONTENT,
  VIDEOS_COPY,
  WORLD_CREATOR_VIDEOS,
  WORLD_VIDEOS_COPY,
  packImage,
} from './_data/biodermaData';
import { BIODERMA_TESTIMONIALS, BIODERMA_REVIEWS, NOON_RATING, NOON_RATING_COUNT, NOON_SOURCE } from './_data/biodermaReviews';

export const generateStaticParams = generateLandingStaticParams;

export function generateMetadata(props: LandingPageProps) {
  return buildLandingMetadata(BIODERMA_LANDING, props);
}

/**
 * The page ad traffic lands on. It has one job, an order, so like the Karseell page it has no
 * add-to-cart button and no related products to wander off to.
 */
export default async function BiodermaSebiumHydraLandingPage({ params }: LandingPageProps) {
  const lang = await resolveLandingLang(params);
  const product = await getLandingProduct(BIODERMA_LANDING.product);
  const pack = packImage(product);

  return (
    <LandingPageShell config={{ ...BIODERMA_LANDING, product }} lang={lang}>
      <div style={GREEN_THEME}>
        <LandingSalesHero
          product={product}
          lang={lang}
          copy={HERO_COPY}
          rating={{ value: NOON_RATING, count: NOON_RATING_COUNT, source: NOON_SOURCE }}
        />
        <LandingFitCheck lang={lang} content={FIT_CONTENT} />
        <LandingIngredientsPanel lang={lang} content={INGREDIENTS_CONTENT} />
        <LandingUsageSteps lang={lang} content={USAGE_CONTENT} />
        <LandingVideos lang={lang} title={ARAB_VIDEOS_COPY.title} note={ARAB_VIDEOS_COPY.note} videos={ARAB_CREATOR_VIDEOS} />
        <LandingVideos lang={lang} title={WORLD_VIDEOS_COPY.title} note={WORLD_VIDEOS_COPY.note} videos={WORLD_CREATOR_VIDEOS} />
        <LandingVideos lang={lang} title={VIDEOS_COPY.title} note={VIDEOS_COPY.note} videos={BIODERMA_VIDEOS} />
        <LandingTestimonials
          reviews={BIODERMA_REVIEWS}
          lang={lang}
          rating={NOON_RATING}
          ratingCount={NOON_RATING_COUNT}
          content={BIODERMA_TESTIMONIALS}
        />
        <LandingTrustPromises lang={lang} />
        <LandingOrderSection
          product={product}
          lang={lang}
          unitLabel={{ ar: 'أنبوبة 40 مل', en: '40 ml tube' }}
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
          shortName={{ ar: 'بيوديرما سبيوم هيدرا', en: 'Bioderma Sébium Hydra' }}
          fallbackImage={pack.src}
          hideOnForm
        />
      </div>
    </LandingPageShell>
  );
}
