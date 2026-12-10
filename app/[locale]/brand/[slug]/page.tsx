import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  COLLECTION_PAGE_SIZE,
  getCollectionPageProductsServer,
  hasActiveCollectionModifiers,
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
import { redirectToCanonicalSlug } from '@/lib/redirect-canonical';
import { pagePath, parsePageParam, totalPages } from '@/lib/pagination';

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const lang = locale === 'en' ? 'en' : 'ar';
  const rawSearch = await searchParams;
  const page = hasActiveCollectionModifiers(parseCollectionQueryState(rawSearch))
    ? 1
    : parsePageParam(rawSearch.page);

  const [detailResult, settings] = await Promise.all([
    getBrandDetailServer(slug, 1, COLLECTION_PAGE_SIZE),
    getSettingsServer(),
  ]);

  if (detailResult.status === 'not_found') {
    notFound();
  }

  if (detailResult.status === 'error') {
    throw new Error(`Failed to fetch brand metadata for slug "${slug}"`);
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
    page,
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
    throw new Error(`Failed to fetch brand page data for slug "${slug}"`);
  }

  const { brand, products: basePaginated, total: baseTotal } = detailResult.data;
  const canonicalSlug = brand.slug ?? slug;
  redirectToCanonicalSlug({
    locale,
    section: 'brand',
    requestedSlug: slug,
    canonicalSlug,
    searchParams: await searchParams,
  });
  const baseProducts = basePaginated?.data ?? [];

  // Unfiltered collections are split into crawlable pages (?page=n); filtered views stay on one page.
  const filtered = hasActiveCollectionModifiers(query);
  const page = filtered ? 1 : parsePageParam((await searchParams).page);
  const pageCount = totalPages(baseTotal, COLLECTION_PAGE_SIZE);
  if (page > pageCount) {
    notFound();
  }

  const [{ products: firstPageProducts, total }, relatedBrands] = await Promise.all([
    getCollectionProductsServer({
      scope: 'brand',
      scopeId: brand.id,
      query,
      baseProducts,
      baseTotal,
    }),
    getRelatedBrandsByConcernServer(brand.id, baseProducts),
  ]);

  let products = firstPageProducts;
  if (page > 1) {
    const pageProducts = await getCollectionPageProductsServer('brand', slug, page);
    if (pageProducts === null) {
      throw new Error(`Failed to fetch page ${page} of brand "${slug}"`);
    }
    if (pageProducts.length === 0) {
      notFound();
    }
    products = pageProducts;
  }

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
    pathWithoutLocale: pagePath(`/brand/${canonicalSlug}`, page),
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
      pagination={!filtered && pageCount > 1 ? { page, totalPages: pageCount } : undefined}
    />
  );
}
