import React from 'react';
import FloatingCart from '@/components/appchrome/FloatingCart';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import { BRAND } from '@/content/brand';
import { buildLandingJsonLd, type LandingPageConfig } from '@/lib/landing-seo';
import type { LandingLang, LandingProductBase } from './types';
import { LandingViewTracker } from './LandingViewTracker';
import { landingAnalyticsProduct } from './landingAnalyticsProduct';
import { getFixedT } from '@/lib/i18n-helpers';

interface LandingPageShellProps {
  config: LandingPageConfig<LandingProductBase>;
  lang: LandingLang;
  /** The page's sections, in order. */
  children: React.ReactNode;
}

/** Structured data, breadcrumbs and the floating cart that wrap every landing page. */
export function LandingPageShell({ config, lang, children }: LandingPageShellProps) {
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'landingShared');
  const { breadcrumb, path } = config;

  const breadcrumbItems = [
    { label: t('landingPageShell.home'), href: `/${lang}` },
    { label: isAr ? breadcrumb.category.ar : breadcrumb.category.en, href: `/${lang}/catalog` },
    { label: isAr ? breadcrumb.label.ar : breadcrumb.label.en, href: `/${lang}${path}` },
  ];

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      {buildLandingJsonLd(config, lang).map((schema) => (
        <script
          key={schema['@type']}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
        />
      ))}

      {config.product.listed && <LandingViewTracker product={landingAnalyticsProduct(config.product)} />}

      <main className="min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2 short:hidden">
          <Breadcrumbs items={breadcrumbItems} locale={lang} />
        </div>
        {children}
      </main>

      <FloatingCart brand={BRAND} />
    </div>
  );
}

export default LandingPageShell;
