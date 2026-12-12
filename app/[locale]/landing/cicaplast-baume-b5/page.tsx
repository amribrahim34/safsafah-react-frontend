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
import { CICAPLAST_LANDING } from './_data/cicaplastLanding';
import { CICAPLAST_CLOSING, CICAPLAST_COMPARISON, CICAPLAST_PILLARS } from './_data/cicaplastContent';
import CicaplastHero from './_components/CicaplastHero';
import CicaplastDescription from './_components/CicaplastDescription';

export const generateStaticParams = generateLandingStaticParams;

export function generateMetadata(props: LandingPageProps) {
  return buildLandingMetadata(CICAPLAST_LANDING, props);
}

export default async function CicaplastLandingPage({ params }: LandingPageProps) {
  const lang = await resolveLandingLang(params);
  const product = await getLandingProduct(CICAPLAST_LANDING.product);

  return (
    <LandingPageShell config={{ ...CICAPLAST_LANDING, product }} lang={lang}>
      <CicaplastHero product={product} lang={lang} />
      <LandingPillars lang={lang} content={CICAPLAST_PILLARS} />
      <CicaplastDescription product={product} lang={lang} />
      <LandingComparison lang={lang} content={CICAPLAST_COMPARISON} />
      <LandingClosingSections product={product} lang={lang} content={CICAPLAST_CLOSING} />
    </LandingPageShell>
  );
}
