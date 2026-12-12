import { getLandingProduct } from '@/lib/api/server/landing';
import React from 'react';
import { LandingPageShell } from '@/components/landing/LandingPageShell';
import { LandingClosingSections } from '@/components/landing/sections/LandingClosingSections';
import { LandingComparison } from '@/components/landing/sections/LandingComparison';
import { LandingTestimonials } from '@/components/landing/sections/LandingTestimonials';
import {
  buildLandingMetadata,
  generateLandingStaticParams,
  resolveLandingLang,
  type LandingPageProps,
} from '@/lib/landing-seo';
import { VICHY_NORMADERM_LANDING } from './_data/vichyNormadermLanding';
import {
  VICHY_NORMADERM_CLOSING,
  VICHY_NORMADERM_COMPARISON,
  VICHY_NORMADERM_TESTIMONIALS,
} from './_data/vichyNormadermContent';
import VichyNormadermHero from './_components/VichyNormadermHero';
import VichyNormadermHighlights from './_components/VichyNormadermHighlights';
import VichyNormadermDescription from './_components/VichyNormadermDescription';
import VichyNormadermFormulaStandards from './_components/VichyNormadermFormulaStandards';

export const generateStaticParams = generateLandingStaticParams;

export function generateMetadata(props: LandingPageProps) {
  return buildLandingMetadata(VICHY_NORMADERM_LANDING, props);
}

export default async function VichyNormadermLandingPage({ params }: LandingPageProps) {
  const lang = await resolveLandingLang(params);
  const product = await getLandingProduct(VICHY_NORMADERM_LANDING.product);

  return (
    <LandingPageShell config={{ ...VICHY_NORMADERM_LANDING, product }} lang={lang}>
      <VichyNormadermHero product={product} lang={lang} />
      <VichyNormadermHighlights lang={lang} />
      <VichyNormadermDescription product={product} lang={lang} />
      <VichyNormadermFormulaStandards lang={lang} />
      <LandingComparison lang={lang} content={VICHY_NORMADERM_COMPARISON} />
      <LandingTestimonials
        reviews={product.reviews}
        lang={lang}
        rating={product.rating}
        ratingCount={product.ratingCount}
        content={VICHY_NORMADERM_TESTIMONIALS}
      />
      <LandingClosingSections product={product} lang={lang} content={VICHY_NORMADERM_CLOSING} />
    </LandingPageShell>
  );
}
