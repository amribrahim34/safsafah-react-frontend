import { getLandingProduct } from '@/lib/api/server/landing';
import React from 'react';
import { LandingPageShell } from '@/components/landing/LandingPageShell';
import { LandingClosingSections } from '@/components/landing/sections/LandingClosingSections';
import { LandingComparison } from '@/components/landing/sections/LandingComparison';
import { LandingPillars } from '@/components/landing/sections/LandingPillars';
import {
  buildLandingMetadata,
  generateLandingStaticParams,
  resolveLandingLang,
  type LandingPageProps,
} from '@/lib/landing-seo';
import { BOJ_AQUA_FRESH_LANDING } from './_data/bojAquaFreshLanding';
import { BOJ_AQUA_FRESH_CLOSING, BOJ_AQUA_FRESH_COMPARISON, BOJ_AQUA_FRESH_PILLARS } from './_data/bojAquaFreshContent';
import BojHero from './_components/BojHero';
import BojDescription from './_components/BojDescription';

export const generateStaticParams = generateLandingStaticParams;

export function generateMetadata(props: LandingPageProps) {
  return buildLandingMetadata(BOJ_AQUA_FRESH_LANDING, props);
}

export default async function BojAquaFreshLandingPage({ params }: LandingPageProps) {
  const lang = await resolveLandingLang(params);
  const product = await getLandingProduct(BOJ_AQUA_FRESH_LANDING.product);

  return (
    <LandingPageShell config={{ ...BOJ_AQUA_FRESH_LANDING, product }} lang={lang}>
      <BojHero product={product} lang={lang} />
      <LandingPillars lang={lang} content={BOJ_AQUA_FRESH_PILLARS} />
      <BojDescription product={product} lang={lang} />
      <LandingComparison lang={lang} content={BOJ_AQUA_FRESH_COMPARISON} />
      <LandingClosingSections product={product} lang={lang} content={BOJ_AQUA_FRESH_CLOSING} />
    </LandingPageShell>
  );
}
