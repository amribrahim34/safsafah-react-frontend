import React from 'react';
import { LandingPageShell } from '@/components/landing/LandingPageShell';
import { LandingFaq } from '@/components/landing/sections/LandingFaq';
import { LandingOrderSection } from '@/components/landing/sections/LandingOrderSection';
import { LandingStickyBar } from '@/components/landing/sections/LandingStickyBar';
import { getLandingProduct } from '@/lib/api/server/landing';
import {
  buildLandingMetadata,
  generateLandingStaticParams,
  resolveLandingLang,
  type LandingPageProps,
} from '@/lib/landing-seo';
import { isOrderable } from '@/lib/landing-offer';
import { jarImage, KARSEELL_LANDING, karseellBundles, LABEL_IMAGE } from './_data/karseellData';
import { HERO_COPY, VIOLET_THEME } from './_data/karseellCopy';
import { PurpleHero } from './_components/PurpleHero';
import { ShadeCheck } from './_components/ShadeCheck';
import { RoutineAndLabel } from './_components/RoutineAndLabel';
import { VideoStrip } from './_components/VideoStrip';

export const generateStaticParams = generateLandingStaticParams;

export function generateMetadata(props: LandingPageProps) {
  return buildLandingMetadata(KARSEELL_LANDING, props);
}

/**
 * The page ad traffic lands on. It has one job, an order, so unlike the other landing pages it
 * has no add-to-cart button and no related products to wander off to.
 */
export default async function KarseellPurpleMaskLandingPage({ params }: LandingPageProps) {
  const lang = await resolveLandingLang(params);
  const product = await getLandingProduct(KARSEELL_LANDING.product);

  return (
    <LandingPageShell config={{ ...KARSEELL_LANDING, product }} lang={lang}>
      <div style={VIOLET_THEME}>
        <PurpleHero product={product} lang={lang} />
        <ShadeCheck lang={lang} productId={product.id} orderable={isOrderable(product)} />
        <RoutineAndLabel lang={lang} labelImage={LABEL_IMAGE} />
        <VideoStrip lang={lang} />
        <LandingOrderSection
          product={product}
          lang={lang}
          bundles={karseellBundles(product.price)}
          packaging={HERO_COPY.packaging}
          unitLabel={{ ar: 'عبوة 500 مل', en: '500 ml jar' }}
          subtitle={{
            ar: 'اكتبي بياناتك وهنوصّلك الطلب لحد البيت خلال 3 إلى 7 أيام. الدفع لما يوصلك.',
            en: 'Leave your details and we will deliver to your door in 3 to 7 days. Pay when it arrives.',
          }}
        />
        <LandingFaq
          faqs={product.faqs}
          lang={lang}
          title={{ ar: 'قبل ما تطلبي', en: 'Before you order' }}
          openFirst
        />
        <LandingStickyBar
          product={{ ...product, images: [jarImage(product)] }}
          lang={lang}
          shortName={{ ar: 'ماسك كارسيل البنفسجي', en: 'Karseell Purple Mask' }}
          fallbackImage={jarImage(product).src}
          hideOnForm
        />
      </div>
    </LandingPageShell>
  );
}
