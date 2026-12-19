import Breadcrumbs, { type BreadcrumbItem } from '@/components/ui/Breadcrumbs';
import FloatingCart from '@/components/appchrome/FloatingCart';
import ShareButtons from '@/components/share/ShareButtons';
import { BRAND } from '@/content/brand';
import { stripHtmlAndDecodeEntities } from '@/lib/seo';
import type { SiteSettings } from '@/lib/api/services/settings.service';
import type { SeoLandingDetail, SeoLandingKind } from '@/types/api/seo-landing.types';
import type { Product } from '@/types/models/product';
import type { RoutineSummary } from '@/types/api/routine.types';
import { buildSeoLandingJsonLd } from '@/app/[locale]/_lib/buildSeoLandingJsonLd';
import FeaturedTopPicksStrip from './FeaturedTopPicksStrip';
import SeoLandingProductBrowser from './SeoLandingProductBrowser';
import { slimProductForListing } from '@/lib/slim-product';
import EditorialBuyingGuide from './EditorialBuyingGuide';
import IngredientLayeringGuide from './IngredientLayeringGuide';
import RoutineStepsCard from './RoutineStepsCard';
import RelatedRoutinesStrip from '@/app/[locale]/_components/routine/RelatedRoutinesStrip';
import SeoLandingFaq from './SeoLandingFaq';
import { dirFor, intlLocaleFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

interface SeoLandingPageViewProps {
  kind: SeoLandingKind;
  entity: SeoLandingDetail;
  products: Product[];
  total: number;
  locale: 'ar' | 'en';
  canonicalSlug: string;
  settings: SiteSettings;
  /** Routines for this concern (concern pages only). */
  routines?: RoutineSummary[];
}

function buildFallbackHeroIntro(
  kind: SeoLandingKind,
  name: string,
  total: number,
  locale: 'ar' | 'en',
): string {
  const formattedCount = total.toLocaleString(intlLocaleFor(locale === 'ar'));
  if (locale === 'ar') {
    return kind === 'ingredient'
      ? `اكتشفي ${formattedCount} منتجًا أصليًا غنيًا بـ ${name} للعناية بالبشرة في مصر عبر صفصافة، مع نصائح الخبراء والروتين المناسب وتوصيل سريع والدفع عند الاستلام.`
      : `تصفحي ${formattedCount} منتجًا أصليًا مخصصًا لـ ${name} في مصر عبر صفصافة، مختارة بعناية من ماركات عالمية موثوقة مع توصيل سريع والدفع عند الاستلام.`;
  }
  return kind === 'ingredient'
    ? `Explore ${formattedCount} authentic ${name} skincare products in Egypt at Safsafah, complete with dermatologist layering guidance, curated routines, and cash on delivery.`
    : `Discover ${formattedCount} targeted skincare formulas for ${name} in Egypt at Safsafah, curated from authentic global brands with fast nationwide delivery.`;
}

export default function SeoLandingPageView({
  kind,
  entity,
  products,
  total,
  locale,
  canonicalSlug,
  settings,
  routines = [],
}: SeoLandingPageViewProps) {
  const isAr = locale === 'ar';
  const t = getFixedT(locale, 'seoLanding');
  const dir = dirFor(isAr);
  const segment = kind === 'ingredient' ? 'ingredient' : 'concern';
  const hubPath = kind === 'ingredient' ? `/${locale}/ingredients` : `/${locale}/concerns`;

  const displayName =
    (isAr ? entity.nameAr : entity.nameEn)?.trim() ||
    entity.nameEn ||
    entity.nameAr;

  const h1Text =
    kind === 'ingredient'
      ? isAr
        ? `منتجات ${displayName} للعناية بالبشرة`
        : `${displayName} Skincare Products`
      : isAr
        ? `العناية بالبشرة: ${displayName}`
        : `${displayName} Skincare Solutions`;

  const rawIntro = stripHtmlAndDecodeEntities(
    isAr ? entity.heroIntroAr : entity.heroIntroEn,
  );
  const heroIntro =
    rawIntro || buildFallbackHeroIntro(kind, displayName, total || products.length, locale);

  const howItWorks = isAr ? entity.howItWorksAr : entity.howItWorksEn;
  const usageTips = isAr ? entity.usageTipsAr : entity.usageTipsEn;
  const faqs = isAr ? entity.faqsAr : entity.faqsEn;

  const breadcrumbs: BreadcrumbItem[] = [
    { label: t('seoLandingPageView.home'), href: `/${locale}` },
    {
      label:
        kind === 'ingredient'
          ? t('seoLandingPageView.ingredients')
          : t('seoLandingPageView.skinConcerns'),
      href: hubPath,
    },
    { label: displayName },
  ];

  const jsonLd = buildSeoLandingJsonLd({
    name: h1Text,
    description: heroIntro,
    locale,
    pathWithoutLocale: `/${segment}/${canonicalSlug}`,
    breadcrumbs,
    products,
    faqs,
    settings,
  });

  return (
    <main className="min-h-screen bg-white text-[#2C2C2C]" dir={dir}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <Breadcrumbs
        items={breadcrumbs}
        locale={locale}
        ariaLabel={t('seoLandingPageView.breadcrumb')}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-14">
        {/* Compact Above-the-Fold Hero */}
        <header className="rounded-2xl border border-[#288880]/15 bg-[#FAF7F2] px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start justify-between gap-3">
            <h1 className="min-w-0 text-xl sm:text-2xl md:text-3xl font-extrabold text-[#2C2C2C] leading-snug">
              {h1Text}
            </h1>
            <ShareButtons
              variant="menu"
              title={h1Text}
              locale={locale}
              url={`/${locale}/${segment}/${canonicalSlug}`}
              className="flex-shrink-0"
            />
          </div>
          <p className="mt-2 max-w-3xl text-xs sm:text-sm leading-relaxed text-[#2C2C2C]/80">
            {heroIntro}
          </p>
        </header>

        {/* Editor's Top Picks Strip (conditional, up to 3) */}
        <FeaturedTopPicksStrip
          items={entity.featuredProducts}
          locale={locale}
        />

        {/* Quick Filter Bar (client state) + Main Product Grid */}
        <SeoLandingProductBrowser
          products={products.map(slimProductForListing)}
          totalCount={total}
          locale={locale}
        />

        {/* Below-the-Grid SEO & Buying Guide Modules */}
        <EditorialBuyingGuide
          entityName={displayName}
          howItWorks={howItWorks}
          usageTips={usageTips}
          locale={locale}
        />

        <IngredientLayeringGuide
          pairsWellWith={entity.pairsWellWith}
          avoidMixingWith={entity.avoidMixingWith}
          locale={locale}
        />

        <RoutineStepsCard
          steps={entity.routineSteps}
          entityName={displayName}
          locale={locale}
        />

        {kind === 'concern' && (
          <RelatedRoutinesStrip routines={routines} name={displayName} locale={locale} />
        )}

        <SeoLandingFaq faqs={faqs} locale={locale} />
      </div>

      <FloatingCart brand={BRAND} />
    </main>
  );
}
