import Image from 'next/image';
import Breadcrumbs, { type BreadcrumbItem } from '@/components/ui/Breadcrumbs';
import FloatingCart from '@/components/appchrome/FloatingCart';
import ShareButtons from '@/components/share/ShareButtons';
import { BRAND } from '@/content/brand';
import type {
  CollectionFilterOptions,
  CollectionQueryState,
  NormalizedFaqEntry,
} from '@/types/api/collection.types';
import type { Product } from '@/types/models/product';
import CollectionChips, { type CollectionChipItem } from './CollectionChips';
import CollectionControls from './CollectionControls';
import CollectionInfiniteGrid from './CollectionInfiniteGrid';
import CollectionPagination from './CollectionPagination';
import CollectionFaq from './CollectionFaq';
import { dirFor, intlLocaleFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

interface CollectionPageViewProps {
  mode: 'category' | 'brand';
  slug: string;
  scopeId: number;
  descendantCategoryIds?: number[];
  locale: string;
  basePath: string;
  heading: string;
  heroImage?: string | null;
  introParagraph: string;
  breadcrumbs: BreadcrumbItem[];
  chipsHeading: string;
  chips: CollectionChipItem[];
  products: Product[];
  totalProducts: number;
  query: CollectionQueryState;
  filterOptions: CollectionFilterOptions;
  faq: NormalizedFaqEntry[];
  jsonLd: Record<string, unknown>;
  /** Set for unfiltered collections with more than one page. */
  pagination?: { page: number; totalPages: number };
}

export default function CollectionPageView({
  mode,
  slug,
  scopeId,
  descendantCategoryIds = [],
  locale,
  basePath,
  heading,
  heroImage,
  introParagraph,
  breadcrumbs,
  chipsHeading,
  chips,
  products,
  totalProducts,
  query,
  filterOptions,
  faq,
  jsonLd,
  pagination,
}: CollectionPageViewProps) {
  const isAr = locale === 'ar';
  const t = getFixedT(locale, 'catalog');
  const dir = dirFor(isAr);
  const formattedTotal = totalProducts.toLocaleString(intlLocaleFor(isAr));
  const filterKey = JSON.stringify(query);

  return (
    <main className="min-h-screen bg-white text-neutral-900" dir={dir}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        {/* 1. One h1 + category image / brand logo */}
        <div className="flex items-center gap-4">
          {heroImage && mode === 'brand' && (
            <div className="flex h-16 w-28 sm:h-20 sm:w-36 flex-shrink-0 items-center justify-center rounded-2xl border border-neutral-200 bg-white p-2 shadow-xs">
              <Image
                src={heroImage}
                alt={heading}
                width={144}
                height={80}
                sizes="(max-width: 640px) 112px, 144px"
                priority
                fetchPriority="high"
                className="max-h-full w-auto object-contain"
              />
            </div>
          )}

          {heroImage && mode === 'category' && (
            <div className="relative h-16 w-16 sm:h-24 sm:w-24 flex-shrink-0 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 shadow-xs">
              <Image
                src={heroImage}
                alt={heading}
                fill
                sizes="(max-width: 640px) 64px, 96px"
                priority
                fetchPriority="high"
                className="object-cover"
              />
            </div>
          )}

          <h1 className="min-w-0 flex-1 text-2xl sm:text-3xl font-extrabold text-neutral-900">
            {heading}
          </h1>

          <ShareButtons variant="menu" title={heading} locale={locale} url={basePath} className="flex-shrink-0" />
        </div>

        {/* 2. Visible breadcrumb */}
        <div className="mt-3 -mx-4 sm:-mx-6 lg:-mx-8">
          <Breadcrumbs
            items={breadcrumbs}
            locale={locale}
            ariaLabel={t('collectionPage.breadcrumb')}
          />
        </div>

        {/* 3. Intro paragraph (2-3 plain-text sentences) */}
        <p className="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-neutral-700">
          {introParagraph}
        </p>

        {/* 4. Subcategory / sibling or related-brand chips */}
        <CollectionChips items={chips} heading={chipsHeading} locale={locale} />

        {/* 5. Products heading with count, filter controls, and 24-per-page SSR + infinite scroll grid */}
        <section className="mt-8" aria-labelledby="collection-products-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h2
              id="collection-products-heading"
              className="text-xl sm:text-2xl font-extrabold text-neutral-900"
            >
              {isAr
                ? `المنتجات (${formattedTotal})`
                : `Products (${formattedTotal})`}
            </h2>
          </div>

          <CollectionControls
            key={`controls-${filterKey}`}
            mode={mode}
            basePath={basePath}
            locale={locale}
            query={query}
            filterOptions={filterOptions}
            brandPrimary={BRAND.primary}
          />

          {products.length > 0 ? (
            <CollectionInfiniteGrid
              key={`grid-${filterKey}-${pagination?.page ?? 1}`}
              mode={mode}
              slug={slug}
              scopeId={scopeId}
              descendantCategoryIds={descendantCategoryIds}
              initialProducts={products}
              initialPage={pagination?.page ?? 1}
              total={totalProducts}
              query={query}
              locale={locale}
              brand={BRAND}
            />
          ) : (
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 py-12 px-4 text-center text-neutral-600">
              {t('collectionPage.noProductsMatchTheSelected')}
            </div>
          )}

          {pagination && pagination.totalPages > 1 && (
            <CollectionPagination
              basePath={basePath}
              page={pagination.page}
              totalPages={pagination.totalPages}
              locale={locale}
            />
          )}
        </section>

        {/* 6. FAQ accordion when faq exists */}
        <CollectionFaq faq={faq} products={products} locale={locale} />
      </div>

      <FloatingCart brand={BRAND} />
    </main>
  );
}
