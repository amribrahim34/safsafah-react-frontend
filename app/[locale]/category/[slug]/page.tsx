import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  COLLECTION_PAGE_SIZE,
  getCollectionPageProductsServer,
  hasActiveCollectionModifiers,
  collectDescendantIdsFromTree,
  findCategoryAncestors,
  getCategoriesTreeServer,
  getCategoryDetailServer,
  getCollectionFilterOptionsServer,
  getCollectionProductsServer,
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
import { getFixedT } from '@/lib/i18n-helpers';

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
    getCategoryDetailServer(slug, 1, COLLECTION_PAGE_SIZE),
    getSettingsServer(),
  ]);

  if (detailResult.status === 'not_found') {
    notFound();
  }

  if (detailResult.status === 'error') {
    throw new Error(`Failed to fetch category metadata for slug "${slug}"`);
  }

  const { category, products } = detailResult.data;
  const pageProducts = products?.data ?? [];

  return buildCollectionMetadata({
    mode: 'category',
    item: category,
    products: pageProducts,
    locale: lang,
    slug: category.slug ?? slug,
    settings,
    page,
  });
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { locale, slug } = await params;
  const lang = locale === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'catalog');
  const query = parseCollectionQueryState(await searchParams);

  const [detailResult, tree, filterOptions, settings] = await Promise.all([
    getCategoryDetailServer(slug, 1, COLLECTION_PAGE_SIZE),
    getCategoriesTreeServer(),
    getCollectionFilterOptionsServer(),
    getSettingsServer(),
  ]);

  if (detailResult.status === 'not_found') {
    notFound();
  }

  if (detailResult.status === 'error') {
    throw new Error(`Failed to fetch category page data for slug "${slug}"`);
  }

  const { category, children, siblings, products: basePaginated, total: baseTotal } =
    detailResult.data;
  const canonicalSlug = category.slug ?? slug;
  redirectToCanonicalSlug({
    locale,
    section: 'category',
    requestedSlug: slug,
    canonicalSlug,
    searchParams: await searchParams,
  });
  const baseProducts = basePaginated?.data ?? [];
  const descendantCategoryIds = collectDescendantIdsFromTree(tree, category.id);

  // Unfiltered collections are split into crawlable pages (?page=n); filtered views stay on one page.
  const filtered = hasActiveCollectionModifiers(query);
  const page = filtered ? 1 : parsePageParam((await searchParams).page);
  const pageCount = totalPages(baseTotal, COLLECTION_PAGE_SIZE);
  if (page > pageCount) {
    notFound();
  }

  const { products: firstPageProducts, total } = await getCollectionProductsServer({
    scope: 'category',
    scopeId: category.id,
    descendantCategoryIds,
    query,
    baseProducts,
    baseTotal,
  });

  let products = firstPageProducts;
  if (page > 1) {
    const pageProducts = await getCollectionPageProductsServer('category', slug, page);
    if (pageProducts === null) {
      throw new Error(`Failed to fetch page ${page} of category "${slug}"`);
    }
    if (pageProducts.length === 0) {
      notFound();
    }
    products = pageProducts;
  }

  const categoryName =
    (isAr ? category.nameAr : category.nameEn)?.trim() ||
    category.nameEn ||
    category.nameAr;

  const ancestors = findCategoryAncestors(tree, canonicalSlug, category.id);
  const breadcrumbs: BreadcrumbItem[] = [
    { label: t('categoryPage.home'), href: `/${lang}` },
    ...ancestors.map((ancestor) => ({
      label:
        (isAr ? ancestor.nameAr : ancestor.nameEn)?.trim() ||
        ancestor.nameEn ||
        ancestor.nameAr,
      href: ancestor.slug
        ? `/${lang}/category/${ancestor.slug}`
        : `/${lang}/catalog?categoryIds=${ancestor.id}`,
    })),
    { label: categoryName },
  ];

  // Children first, then siblings.
  const chips: CollectionChipItem[] = [...(children ?? []), ...(siblings ?? [])]
    .filter((c) => Boolean(c.slug))
    .map((c) => ({
      id: c.id,
      name: (isAr ? c.nameAr : c.nameEn)?.trim() || c.nameEn || c.nameAr,
      href: `/${lang}/category/${c.slug}`,
      image: c.image,
      count: c.productsCount,
    }));

  const introParagraph = buildCollectionIntro({
    mode: 'category',
    item: category,
    products: baseProducts.length > 0 ? baseProducts : products,
    totalCount: baseTotal,
    locale: lang,
    settings,
  });

  const metaDescription = buildCollectionDescription({
    mode: 'category',
    item: category,
    products: baseProducts.length > 0 ? baseProducts : products,
    locale: lang,
    settings,
  });

  const faq = normalizeFaqEntries(category, lang);

  const jsonLd = buildCollectionJsonLd({
    name: categoryName,
    description: metaDescription,
    locale: lang,
    pathWithoutLocale: pagePath(`/category/${canonicalSlug}`, page),
    breadcrumbs,
    products,
    faq,
    settings,
  });

  return (
    <CollectionPageView
      mode="category"
      slug={canonicalSlug}
      scopeId={category.id}
      descendantCategoryIds={descendantCategoryIds}
      locale={lang}
      basePath={`/${lang}/category/${canonicalSlug}`}
      heading={categoryName}
      heroImage={category.image}
      introParagraph={introParagraph}
      breadcrumbs={breadcrumbs}
      chipsHeading={t('categoryPage.subcategoriesRelated')}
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
