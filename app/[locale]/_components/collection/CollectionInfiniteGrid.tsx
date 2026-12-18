'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import ProductGrid from '@/components/products/ProductGrid';
import { apiClient } from '@/lib/api/client';
import { productsService } from '@/lib/api/services/products.service';
import type { CollectionQueryState } from '@/types/api/collection.types';
import type { Product, ProductFilters } from '@/types/models/product';
import type { BrandColors } from '@/types/models/brand';
import { getFixedT } from '@/lib/i18n-helpers';

const PAGE_SIZE = 24;

interface CollectionInfiniteGridProps {
  mode: 'category' | 'brand';
  slug: string;
  scopeId: number;
  descendantCategoryIds?: number[];
  initialProducts: Product[];
  /** Page the initial products belong to (?page=n); scrolling continues from the next one. */
  initialPage?: number;
  total: number;
  query: CollectionQueryState;
  locale: string;
  brand: BrandColors;
}

function hasFilters(query: CollectionQueryState): boolean {
  return (
    query.brandIds.length > 0 ||
    query.categoryIds.length > 0 ||
    query.skinTypeIds.length > 0 ||
    query.skinConcernIds.length > 0 ||
    query.minPrice !== undefined ||
    query.maxPrice !== undefined ||
    query.sale
  );
}

export default function CollectionInfiniteGrid({
  mode,
  slug,
  scopeId,
  descendantCategoryIds = [],
  initialProducts,
  initialPage = 1,
  total,
  query,
  locale,
  brand,
}: CollectionInfiniteGridProps) {
  const t = getFixedT(locale, 'catalog');
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reachedEnd, setReachedEnd] = useState(
    initialProducts.length >= total ||
      initialProducts.length === 0 ||
      initialPage * PAGE_SIZE >= total,
  );

  const currentPageRef = useRef(initialPage);
  const isFetchingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const hasMore = !reachedEnd && products.length < total && !loadError;

  const loadMore = useCallback(async () => {
    if (isFetchingRef.current || reachedEnd || products.length >= total) return;

    isFetchingRef.current = true;
    setIsLoadingMore(true);
    setLoadError(false);

    const nextPage = currentPageRef.current + 1;

    try {
      let nextProducts: Product[] = [];

      if (!hasFilters(query)) {
        const endpoint =
          mode === 'category'
            ? `/categories/${encodeURIComponent(slug)}`
            : `/brands/${encodeURIComponent(slug)}`;
        const response = await apiClient.get<{
          data?: { products?: { data?: Product[] } };
        }>(endpoint, {
          params: { page: nextPage, limit: PAGE_SIZE },
        });
        nextProducts = response.data?.data?.products?.data ?? [];
      } else {
        const filters: ProductFilters = {
          page: nextPage,
          limit: PAGE_SIZE,
          categoryIds:
            mode === 'category'
              ? descendantCategoryIds.length > 0
                ? descendantCategoryIds
                : [scopeId]
              : query.categoryIds.length > 0
                ? query.categoryIds
                : undefined,
          brandIds:
            mode === 'brand'
              ? [scopeId]
              : query.brandIds.length > 0
                ? query.brandIds
                : undefined,
          skinTypeIds:
            query.skinTypeIds.length > 0 ? query.skinTypeIds : undefined,
          skinConcernIds:
            query.skinConcernIds.length > 0 ? query.skinConcernIds : undefined,
          minPrice: query.minPrice,
          maxPrice: query.maxPrice,
          sale: query.sale || undefined,
        };
        const result = await productsService.getProducts(filters);
        nextProducts = result.products ?? [];
      }

      if (nextProducts.length === 0) {
        currentPageRef.current = nextPage;
        setReachedEnd(true);
      } else {
        currentPageRef.current = nextPage;
        if (nextProducts.length < PAGE_SIZE || nextPage * PAGE_SIZE >= total) {
          setReachedEnd(true);
        }
        setProducts((prev) => {
          const existingIds = new Set(prev.map((item) => item.id));
          const merged = [
            ...prev,
            ...nextProducts.filter((item) => !existingIds.has(item.id)),
          ];
          if (merged.length >= total) {
            setReachedEnd(true);
          }
          return merged;
        });
      }
    } catch {
      setLoadError(true);
    } finally {
      isFetchingRef.current = false;
      setIsLoadingMore(false);
    }
  }, [mode, slug, scopeId, descendantCategoryIds, query, reachedEnd, products.length, total]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: '250px' },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  return (
    <div>
      <ProductGrid
        products={products}
        brand={brand}
        columnsClassName="grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3"
        eagerCount={4}
      />

      {hasMore && <div ref={sentinelRef} className="h-6" aria-hidden="true" />}

      {isLoadingMore && (
        <div className="flex justify-center py-6" role="status" aria-live="polite">
          <div
            className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-200 border-t-[#237971]"
            aria-label={t('collectionGrid.loadingMoreProducts')}
          />
        </div>
      )}

      {loadError && (
        <div className="py-6 text-center">
          <button
            type="button"
            onClick={() => {
              setLoadError(false);
              loadMore();
            }}
            className="rounded-xl border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
          >
            {t('collectionGrid.retryLoadingMore')}
          </button>
        </div>
      )}

      {!hasMore && !isLoadingMore && products.length > 0 && (
        <p className="py-6 text-center text-sm text-neutral-500">
          {t('collectionGrid.allProductsShown')}
        </p>
      )}
    </div>
  );
}
