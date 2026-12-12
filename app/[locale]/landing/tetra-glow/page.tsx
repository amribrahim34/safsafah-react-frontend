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
import { TETRA_GLOW_LANDING } from './_data/tetraGlowLanding';
import {
  TETRA_GLOW_CLOSING,
  TETRA_GLOW_COMPARISON,
  TETRA_GLOW_PILLARS,
} from './_data/tetraGlowContent';
import TetraGlowHero from './_components/TetraGlowHero';
import TetraGlowDescription from './_components/TetraGlowDescription';

export const generateStaticParams = generateLandingStaticParams;

export function generateMetadata(props: LandingPageProps) {
  return buildLandingMetadata(TETRA_GLOW_LANDING, props);
}

export default async function TetraGlowLandingPage({ params }: LandingPageProps) {
  const lang = await resolveLandingLang(params);
  const product = await getLandingProduct(TETRA_GLOW_LANDING.product);

  return (
    <LandingPageShell config={{ ...TETRA_GLOW_LANDING, product }} lang={lang}>
      <TetraGlowHero product={product} lang={lang} />
      <LandingPillars lang={lang} content={TETRA_GLOW_PILLARS} />
      <TetraGlowDescription product={product} lang={lang} />
      <LandingComparison lang={lang} content={TETRA_GLOW_COMPARISON} />
      <LandingClosingSections product={product} lang={lang} content={TETRA_GLOW_CLOSING} />
    </LandingPageShell>
  );
}
