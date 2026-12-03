import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Breadcrumbs, { type BreadcrumbItem } from '@/components/ui/Breadcrumbs';
import FloatingCart from '@/components/appchrome/FloatingCart';
import { BRAND } from '@/content/brand';
import { buildAlternates, buildOrganizationJsonLd } from '@/lib/seo';
import { getAllBrandsResultServer, getSettingsServer } from '@/lib/api/server';

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';

  const rawTitle = isAr
    ? 'العلامات التجارية الأصلية في مصر | صفصافه'
    : 'Authentic Skincare Brands in Egypt | Safsafah';

  const description = isAr
    ? 'تصفحي جميع العلامات التجارية الأصلية للعناية بالبشرة والشعر في متجر صفصافه مصر مع الدفع عند الاستلام وتوصيل سريع 1-5 أيام وإرجاع خلال 14 يومًا.'
    : 'Browse all authentic skincare and beauty brands at Safsafah Egypt with cash on delivery, fast 1-5 day nationwide shipping, and 14-day easy returns.';

  const canonicalUrl = `${BASE_URL}/${lang}/brands`;

  return {
    title: { absolute: rawTitle },
    description,
    alternates: buildAlternates(lang, '/brands'),
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
        'max-video-preview': -1,
      },
    },
    openGraph: {
      type: 'website',
      title: rawTitle,
      description,
      url: canonicalUrl,
      siteName: isAr ? 'Safsafah | صفصافه' : 'Safsafah',
      locale: isAr ? 'ar_EG' : 'en_US',
    },
  };
}

export default async function BrandsHubPage({ params }: PageProps) {
  const { locale } = await params;
  const lang = locale === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  const dir = isAr ? 'rtl' : 'ltr';

  const [brandsResult, settings] = await Promise.all([
    getAllBrandsResultServer({ cache: 'no-store' }),
    getSettingsServer(),
  ]);

  if (brandsResult.status === 'error') {
    throw new Error('Failed to fetch brands list');
  }

  const allBrands = brandsResult.status === 'ok' ? brandsResult.data : [];

  const brands = allBrands.filter((b) => Boolean(b.slug));
  const heading = isAr ? 'العلامات التجارية' : 'Brands';

  const breadcrumbs: BreadcrumbItem[] = [
    { label: isAr ? 'الرئيسية' : 'Home', href: `/${lang}` },
    { label: heading },
  ];

  const pageUrl = `${BASE_URL}/${lang}/brands`;
  const websiteId = `${BASE_URL}#website`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const itemListId = `${pageUrl}#itemlist`;
  const orgId = buildOrganizationJsonLd(settings)['@id'] as string;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: BASE_URL,
        name: isAr ? 'صفصافه' : 'Safsafah',
        inLanguage: isAr ? 'ar-EG' : 'en-EG',
        publisher: { '@id': orgId },
      },
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#webpage`,
        name: heading,
        url: pageUrl,
        inLanguage: isAr ? 'ar-EG' : 'en-EG',
        isPartOf: { '@id': websiteId },
        breadcrumb: { '@id': breadcrumbId },
        mainEntity: { '@id': itemListId },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': breadcrumbId,
        itemListElement: breadcrumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.label,
          item: crumb.href ? `${BASE_URL}${crumb.href}` : pageUrl,
        })),
      },
      {
        '@type': 'ItemList',
        '@id': itemListId,
        numberOfItems: brands.length,
        itemListElement: brands.map((brand, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: `${BASE_URL}/${lang}/brand/${brand.slug}`,
          name: (isAr ? brand.nameAr : brand.nameEn) || brand.nameEn || brand.nameAr,
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-white text-neutral-900" dir={dir}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
          {heading}
        </h1>

        <div className="mt-3 -mx-4 sm:-mx-6 lg:-mx-8">
          <Breadcrumbs
            items={breadcrumbs}
            locale={lang}
            ariaLabel={isAr ? 'مسار التنقل' : 'Breadcrumb'}
          />
        </div>

        <p className="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-neutral-700">
          {isAr
            ? 'تصفحي دليل العلامات التجارية الأصلية المتوفرة في صفصافه مصر. اختاري ماركتك المفضلة لاستعراض جميع منتجاتها الأصلية بأسعار واضحة وتوصيل سريع والدفع عند الاستلام.'
            : 'Explore all authentic skincare and beauty brands available at Safsafah Egypt. Choose a brand below to browse its full range with fast nationwide delivery and cash on delivery.'}
        </p>

        {brands.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {brands.map((brand) => {
              const primaryName =
                (isAr ? brand.nameAr : brand.nameEn)?.trim() ||
                brand.nameEn ||
                brand.nameAr;
              const secondaryName =
                isAr && brand.nameEn && brand.nameEn !== primaryName
                  ? brand.nameEn
                  : null;
              const initial = primaryName.charAt(0).toUpperCase() || '#';

              return (
                <Link
                  key={brand.id}
                  href={`/${lang}/brand/${brand.slug}`}
                  className="group flex flex-col items-center justify-between rounded-2xl border border-neutral-200 bg-white p-4 text-center shadow-xs transition-all hover:border-[#237971] hover:shadow-md"
                >
                  <div className="flex h-16 w-full items-center justify-center mb-3">
                    {brand.logo ? (
                      <Image
                        src={brand.logo}
                        alt={primaryName}
                        width={120}
                        height={64}
                        sizes="120px"
                        className="max-h-16 w-auto object-contain"
                      />
                    ) : (
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-lg font-extrabold text-[#237971]">
                        {initial}
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-neutral-900 group-hover:text-[#237971]">
                      {primaryName}
                    </div>
                    {secondaryName && (
                      <div className="text-xs text-neutral-500 mt-0.5">
                        {secondaryName}
                      </div>
                    )}
                    {typeof brand.productsCount === 'number' && (
                      <div className="mt-1.5 text-xs font-medium text-neutral-600">
                        {brand.productsCount.toLocaleString(isAr ? 'ar-EG' : 'en-EG')}{' '}
                        {isAr ? 'منتج' : 'products'}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-neutral-200 bg-neutral-50 py-12 text-center text-neutral-600">
            {isAr ? 'لا توجد علامات تجارية متاحة حاليًا.' : 'No brands available right now.'}
          </div>
        )}
      </div>

      <FloatingCart brand={BRAND} />
    </main>
  );
}
