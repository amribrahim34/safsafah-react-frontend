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
import { DR_ALTHEA_345_LANDING } from './_data/drAlthea345Landing';
import {
  DR_ALTHEA_345_CLOSING,
  DR_ALTHEA_345_COMPARISON,
  DR_ALTHEA_345_TESTIMONIALS,
} from './_data/drAlthea345Content';
import DrAltheaHero from './_components/DrAltheaHero';
import DrAltheaHighlights from './_components/DrAltheaHighlights';
import DrAltheaDescription from './_components/DrAltheaDescription';
import DrAltheaUsageAndPurity from './_components/DrAltheaUsageAndPurity';

export const generateStaticParams = generateLandingStaticParams;

export function generateMetadata(props: LandingPageProps) {
  return buildLandingMetadata(DR_ALTHEA_345_LANDING, props);
}

export default async function DrAlthea345LandingPage({ params }: LandingPageProps) {
  const lang = await resolveLandingLang(params);
  const product = await getLandingProduct(DR_ALTHEA_345_LANDING.product);

  return (
    <LandingPageShell config={{ ...DR_ALTHEA_345_LANDING, product }} lang={lang}>
      <DrAltheaHero product={product} lang={lang} />
      <DrAltheaHighlights lang={lang} />
      <DrAltheaDescription product={product} lang={lang} />
      <DrAltheaUsageAndPurity lang={lang} />
      <LandingComparison lang={lang} content={DR_ALTHEA_345_COMPARISON} />
      <LandingTestimonials
        reviews={product.reviews}
        lang={lang}
        rating={product.rating}
        ratingCount={product.ratingCount}
        content={DR_ALTHEA_345_TESTIMONIALS}
      />
      <LandingClosingSections product={product} lang={lang} content={DR_ALTHEA_345_CLOSING} />
    </LandingPageShell>
  );
}
