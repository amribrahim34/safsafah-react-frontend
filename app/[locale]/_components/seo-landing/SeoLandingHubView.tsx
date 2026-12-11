import Link from 'next/link';
import { ArrowLeft, ArrowRight, FlaskConical, Sparkles } from 'lucide-react';
import Breadcrumbs, { type BreadcrumbItem } from '@/components/ui/Breadcrumbs';
import FloatingCart from '@/components/appchrome/FloatingCart';
import { BRAND } from '@/content/brand';
import { resolveSeoLandingSlug } from '@/lib/api/server/seo-landings';
import type { SiteSettings } from '@/lib/api/services/settings.service';
import type { SeoLandingKind, SeoLandingSummary } from '@/types/api/seo-landing.types';
import { buildSeoLandingHubJsonLd } from '@/app/[locale]/_lib/buildSeoLandingJsonLd';
import { dirFor, intlLocaleFor } from '@/lib/locale-codes';

interface SeoLandingHubViewProps {
  kind: SeoLandingKind;
  items: SeoLandingSummary[];
  locale: 'ar' | 'en';
  settings: SiteSettings;
}

export default function SeoLandingHubView({
  kind,
  items,
  locale,
  settings,
}: SeoLandingHubViewProps) {
  const isAr = locale === 'ar';
  const dir = dirFor(isAr);
  const routePath = kind === 'ingredient' ? '/ingredients' : '/concerns';
  const segment = kind === 'ingredient' ? 'ingredient' : 'concern';

  const heading =
    kind === 'ingredient'
      ? isAr
        ? 'دليل المكونات الفعالة'
        : 'Active Skincare Ingredients'
      : isAr
        ? 'دليل مشاكل البشرة'
        : 'Skin Concerns Directory';

  const intro =
    kind === 'ingredient'
      ? isAr
        ? 'استكشفي المكونات الفعالة في منتجات العناية بالبشرة المتوفرة في صفصافة مصر. اختاري أي مكون للتعرف على فوائده، وطريقة استخدامه، وأفضل المنتجات الأصلية التي تحتوي عليه.'
        : 'Browse active skincare ingredients curated at Safsafah Egypt. Select an ingredient to explore how it works, layering compatibility, and authentic formulas available with fast delivery.'
      : isAr
        ? 'اختاري مشكلة البشرة التي تودين معالجتها لاستعراض المنتجات الموصى بها، والنصائح العلمية، والروتين المتكامل المتاح في صفصافة مصر.'
        : 'Find targeted skincare routines and dermatologist-backed formulas by skin concern at Safsafah Egypt, with fast nationwide shipping and cash on delivery.';

  const breadcrumbs: BreadcrumbItem[] = [
    { label: isAr ? 'الرئيسية' : 'Home', href: `/${locale}` },
    { label: heading },
  ];

  const indexableItems = items.filter((item) => {
    const slug = resolveSeoLandingSlug(item, locale);
    return item.isIndexable && Boolean(slug);
  });

  const jsonLdItems = indexableItems.map((item) => ({
    name: (isAr ? item.nameAr : item.nameEn)?.trim() || item.nameEn || item.nameAr,
    href: `/${locale}/${segment}/${resolveSeoLandingSlug(item, locale)}`,
  }));

  const jsonLd = buildSeoLandingHubJsonLd({
    name: heading,
    description: intro,
    locale,
    routePath,
    breadcrumbs,
    items: jsonLdItems,
    settings,
  });

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
  const BadgeIcon = kind === 'ingredient' ? FlaskConical : Sparkles;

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
        ariaLabel={isAr ? 'مسار التنقل' : 'Breadcrumb'}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-14">
        <header className="rounded-3xl border border-[#288880]/15 bg-[#FAF7F2] p-5 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#007F75]/10 px-3 py-1 text-xs font-bold text-[#007F75] mb-3">
            <BadgeIcon className="h-4 w-4" aria-hidden="true" />
            <span>
              {kind === 'ingredient'
                ? isAr
                  ? 'موسوعة المكونات'
                  : 'Ingredient Library'
                : isAr
                  ? 'حلول مخصصة'
                  : 'Targeted Skincare'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#2C2C2C]">
            {heading}
          </h1>
          <p className="mt-3 max-w-3xl text-sm sm:text-base leading-relaxed text-[#2C2C2C]/80">
            {intro}
          </p>
        </header>

        {indexableItems.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {indexableItems.map((item) => {
              const primaryName =
                (isAr ? item.nameAr : item.nameEn)?.trim() ||
                item.nameEn ||
                item.nameAr;
              const secondaryName =
                isAr && item.nameEn && item.nameEn !== primaryName
                  ? item.nameEn
                  : !isAr && item.nameAr && item.nameAr !== primaryName
                    ? item.nameAr
                    : null;
              const slug = resolveSeoLandingSlug(item, locale);

              return (
                <Link
                  key={item.id}
                  href={`/${locale}/${segment}/${slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs transition-all hover:border-[#007F75] hover:bg-[#FAF7F2]/60 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#007F75]/10 text-[#007F75] group-hover:bg-[#007F75] group-hover:text-white transition-colors">
                        <BadgeIcon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-[#8DA78A]/20 px-2.5 py-0.5 text-xs font-bold text-[#2C2C2C]">
                        {item.productsCount.toLocaleString(intlLocaleFor(isAr))}{' '}
                        {isAr ? 'منتج' : 'products'}
                      </span>
                    </div>

                    <h2 className="mt-4 text-base sm:text-lg font-extrabold text-[#2C2C2C] group-hover:text-[#007F75] transition-colors">
                      {primaryName}
                    </h2>
                    {secondaryName && (
                      <p className="mt-0.5 text-xs text-neutral-500">
                        {secondaryName}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-[#007F75]">
                    <span>{isAr ? 'تصفح المنتجات والدليل' : 'Explore guide & products'}</span>
                    <ArrowIcon
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-neutral-200 bg-[#FAF7F2] py-12 px-4 text-center text-neutral-600">
            {kind === 'ingredient'
              ? isAr
                ? 'لا توجد صفحات مكونات متاحة حاليًا.'
                : 'No ingredient guides available right now.'
              : isAr
                ? 'لا توجد صفحات مشاكل بشرة متاحة حاليًا.'
                : 'No skin concern guides available right now.'}
          </div>
        )}
      </div>

      <FloatingCart brand={BRAND} />
    </main>
  );
}
