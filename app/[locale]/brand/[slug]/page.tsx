import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  COLLECTION_PAGE_SIZE,
  getBrandDetailServer,
  getCollectionFilterOptionsServer,
  getCollectionProductsServer,
  getRelatedBrandsByConcernServer,
  getSettingsServer,
  normalizeFaqEntries,
  parseCollectionQueryState,
  type RawSearchParams,
} from '@/lib/api/server';
import {
  buildCollectionDescription,
  buildCollectionIntro,
  buildCollectionMetadata,
} from '@/app/[locale]/_lib/collectionMetadata';
import { buildCollectionJsonLd } from '@/app/[locale]/_lib/buildCollectionJsonLd';
import CollectionPageView from '@/app/[locale]/_components/collection/CollectionPageView';
import type { CollectionChipItem } from '@/app/[locale]/_components/collection/CollectionChips';
import type { BreadcrumbItem } from '@/components/ui/Breadcrumbs';

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const lang = locale === 'en' ? 'en' : 'ar';

  const [detailResult, settings] = await Promise.all([
    getBrandDetailServer(slug, 1, COLLECTION_PAGE_SIZE),
    getSettingsServer(),
  ]);

  if (detailResult.status === 'not_found') {
    notFound();
  }

  if (detailResult.status === 'error') {
    return {
      title: lang === 'ar' ? 'العلامة التجارية | صفصافه' : 'Brand | Safsafah',
    };
  }

  const { brand, products } = detailResult.data;
  const pageProducts = products?.data ?? [];

  return buildCollectionMetadata({
    mode: 'brand',
    item: brand,
    products: pageProducts,
    locale: lang,
    slug: brand.slug ?? slug,
    settings,
  });
}

export default async function BrandPage({ params, searchParams }: PageProps) {
  const { locale, slug } = await params;
  const lang = locale === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  const query = parseCollectionQueryState(await searchParams);

  const [detailResult, filterOptions, settings] = await Promise.all([
    getBrandDetailServer(slug, 1, COLLECTION_PAGE_SIZE),
    getCollectionFilterOptionsServer(),
    getSettingsServer(),
  ]);

  if (detailResult.status === 'not_found') {
    notFound();
  }

  if (detailResult.status === 'error') {
    return (
      <main className="min-h-screen bg-white text-neutral-900">
        <div className="max-w-7xl mx-auto px-4 py-12 text-center text-red-600">
          {isAr
            ? 'تعذر تحميل العلامة التجارية حاليًا'
            : 'Unable to load brand right now'}
        </div>
      </main>
    );
  }

  const { brand, products: basePaginated, total: baseTotal } = detailResult.data;
  const canonicalSlug = brand.slug ?? slug;
  const baseProducts = basePaginated?.data ?? [];

  const [{ products, total }, relatedBrands] = await Promise.all([
    getCollectionProductsServer({
      scope: 'brand',
      scopeId: brand.id,
      query,
      baseProducts,
      baseTotal,
    }),
    getRelatedBrandsByConcernServer(brand.id, baseProducts),
  ]);

  const brandName =
    (isAr ? brand.nameAr : brand.nameEn)?.trim() || brand.nameEn || brand.nameAr;

  const breadcrumbs: BreadcrumbItem[] = [
    { label: isAr ? 'الرئيسية' : 'Home', href: `/${lang}` },
    { label: isAr ? 'العلامات التجارية' : 'Brands', href: `/${lang}/brands` },
    { label: brandName },
  ];

  const chips: CollectionChipItem[] = relatedBrands
    .filter((b) => Boolean(b.slug))
    .map((b) => ({
      id: b.id,
      name: (isAr ? b.nameAr : b.nameEn)?.trim() || b.nameEn || b.nameAr,
      href: `/${lang}/brand/${b.slug}`,
      image: b.logo,
      count: b.productsCount,
    }));

  const introParagraph = buildCollectionIntro({
    mode: 'brand',
    item: brand,
    products: baseProducts.length > 0 ? baseProducts : products,
    totalCount: baseTotal,
    locale: lang,
    settings,
  });

  const metaDescription = buildCollectionDescription({
    mode: 'brand',
    item: brand,
    products: baseProducts.length > 0 ? baseProducts : products,
    locale: lang,
    settings,
  });

  const faq = normalizeFaqEntries(brand, lang);

  const jsonLd = buildCollectionJsonLd({
    name: brandName,
    description: metaDescription,
    locale: lang,
    pathWithoutLocale: `/brand/${canonicalSlug}`,
    breadcrumbs,
    products,
    faq,
    settings,
  });

  return (
    <CollectionPageView
      mode="brand"
      slug={canonicalSlug}
      scopeId={brand.id}
      locale={lang}
      basePath={`/${lang}/brand/${canonicalSlug}`}
      heading={brandName}
      heroImage={brand.logo}
      introParagraph={introParagraph}
      breadcrumbs={breadcrumbs}
      chipsHeading={
        isAr
          ? 'علامات تجارية أخرى لنفس احتياج البشرة'
          : 'Other Brands for the Same Concern'
      }
      chips={chips}
      products={products}
      totalProducts={total}
      query={query}
      filterOptions={filterOptions}
      faq={faq}
      jsonLd={jsonLd}
    />
  );
}
