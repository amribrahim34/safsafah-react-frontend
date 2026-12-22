import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchProducts, fetchAllFilters } from '@/store/slices/productsSlice';
import type { Product, ProductFilters } from '@/types';
import type { Locale } from '@/lib/locale-navigation';
import type { FilterState } from '@/components/catalog/filters/Filters';
import { buildCatalogQuery, parseCatalogUrl, type CatalogDraftFilters } from '../_lib/catalogUrl';
import type { FilterPill } from '@/types/api/catalog-filters.types';
import { buildFilterPills } from '../_lib/filterPills';

const PAGE_SIZE = 12;

/**
 * Catalog filtering. The URL is the source of truth: it decides which products are fetched, and
 * its values seed the editable filter panel whenever it changes.
 */
export function useCatalogFilters(lang: Locale) {
  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Infinite scroll bookkeeping. Refs, because changing them should not re-render.
  const filterGenerationRef = useRef(0);
  const infinitePageRef = useRef(1);

  const { total, catalogFilters, isLoading, isLoadingCatalogFilters, isLoadingFilters, error } = useAppSelector(
    (state) => state.products,
  );

  // ── URL → filters ─────────────────────────────────────────────────────────
  const urlKey = searchParams.toString();
  const urlState = useMemo(() => parseCatalogUrl(new URLSearchParams(urlKey)), [urlKey]);
  const { baseFilters } = urlState;

  // ── Editable filter panel (a draft until applied to the URL) ──────────────
  const [searchQuery, setSearchQuery] = useState(urlState.searchQuery);
  const [selectedBrandIds, setSelectedBrandIds] = useState(urlState.brandIds);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState(urlState.categoryIds);
  const [selectedSkinTypeIds, setSelectedSkinTypeIds] = useState(urlState.skinTypeIds);
  const [selectedSkinConcernIds, setSelectedSkinConcernIds] = useState(urlState.skinConcernIds);
  const [selectedProductType, setSelectedProductType] = useState(urlState.productType);
  const [onSale, setOnSale] = useState(urlState.onSale);
  const [recommended, setRecommended] = useState(urlState.recommended);
  const [inStockOnly, setInStockOnly] = useState(urlState.inStockOnly);
  const [priceRange, setPriceRange] = useState<[number, number]>(urlState.priceRange);
  const [sortValue, setSortValue] = useState(urlState.sortValue);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // When the URL changes (navigation, back button, applied filters), reset the draft to match it.
  // Done while rendering rather than in an effect, so the panel never shows stale values.
  const [syncedUrlKey, setSyncedUrlKey] = useState(urlKey);
  if (syncedUrlKey !== urlKey) {
    setSyncedUrlKey(urlKey);
    setSearchQuery(urlState.searchQuery);
    setSelectedBrandIds(urlState.brandIds);
    setSelectedCategoryIds(urlState.categoryIds);
    setSelectedSkinTypeIds(urlState.skinTypeIds);
    setSelectedSkinConcernIds(urlState.skinConcernIds);
    setSelectedProductType(urlState.productType);
    setOnSale(urlState.onSale);
    setRecommended(urlState.recommended);
    setInStockOnly(urlState.inStockOnly);
    setPriceRange(urlState.priceRange);
    setSortValue(urlState.sortValue);
  }

  // ── Products: replaced on every filter change, appended on scroll ─────────
  const [accumulatedProducts, setAccumulatedProducts] = useState<Product[]>([]);

  // True while a page after the first is being fetched. State, not the page ref, so it can be
  // read while rendering.
  const [isFetchingNextPage, setIsFetchingNextPage] = useState(false);
  const isInitialLoading = isLoading && !isFetchingNextPage;
  const isLoadingMore = isLoading && isFetchingNextPage;
  const hasMore = total > 0 && accumulatedProducts.length < total;

  useEffect(() => {
    dispatch(fetchAllFilters());
  }, [dispatch]);

  // Fetch page 1 whenever the URL's filters change. The generation counter drops late answers
  // from an earlier filter set.
  useEffect(() => {
    const generation = ++filterGenerationRef.current;
    infinitePageRef.current = 1;

    dispatch(fetchProducts({ ...baseFilters, page: 1, limit: PAGE_SIZE }))
      .unwrap()
      .then((result) => {
        if (filterGenerationRef.current !== generation) return;
        setAccumulatedProducts(result.products);
      })
      .catch(() => {});
  }, [baseFilters, dispatch]);

  /** Next page, called when the sentinel at the bottom of the grid scrolls into view. */
  const loadMore = useCallback(() => {
    if (isLoading) return;
    if (total > 0 && accumulatedProducts.length >= total) return;

    const nextPage = infinitePageRef.current + 1;
    const generation = filterGenerationRef.current;

    infinitePageRef.current = nextPage;
    setIsFetchingNextPage(true);
    dispatch(fetchProducts({ ...baseFilters, page: nextPage, limit: PAGE_SIZE }))
      .unwrap()
      .then((result) => {
        if (filterGenerationRef.current !== generation) return;
        setAccumulatedProducts((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          return [...prev, ...result.products.filter((p) => !existingIds.has(p.id))];
        });
      })
      .catch(() => {
        infinitePageRef.current = nextPage - 1;
      })
      .finally(() => setIsFetchingNextPage(false));
  }, [isLoading, accumulatedProducts.length, total, baseFilters, dispatch]);

  // ── Actions that change the URL ───────────────────────────────────────────
  const pushCatalog = useCallback(
    (query: string) => router.push(query ? `/${lang}/catalog?${query}` : `/${lang}/catalog`),
    [router, lang],
  );

  const applyFilters = useCallback(() => {
    router.push(
      `/${lang}/catalog?${buildCatalogQuery({
        searchQuery,
        brandIds: selectedBrandIds,
        categoryIds: selectedCategoryIds,
        skinTypeIds: selectedSkinTypeIds,
        skinConcernIds: selectedSkinConcernIds,
        productType: selectedProductType,
        priceRange,
        recommended,
        onSale,
        inStockOnly,
      })}`,
    );
  }, [
    router,
    lang,
    searchQuery,
    selectedBrandIds,
    selectedCategoryIds,
    selectedSkinTypeIds,
    selectedSkinConcernIds,
    selectedProductType,
    priceRange,
    recommended,
    onSale,
    inStockOnly,
  ]);

  const handleSortChange = useCallback(
    (value: string) => {
      setSortValue(value);
      const [sortBy, sortOrder] = value.split('-');

      const params = new URLSearchParams(searchParams.toString());
      params.delete('page');
      if (sortBy && sortBy !== 'relevance') {
        params.set('sortBy', sortBy);
        if (sortOrder) params.set('sortOrder', sortOrder);
      } else {
        params.delete('sortBy');
        params.delete('sortOrder');
      }
      router.push(`/${lang}/catalog?${params.toString()}`);
    },
    [searchParams, router, lang],
  );

  const applyUrlOverrides = useCallback(
    (overrides: Partial<CatalogDraftFilters>) => {
      const query = buildCatalogQuery({
        searchQuery: urlState.searchQuery,
        brandIds: urlState.brandIds,
        categoryIds: urlState.categoryIds,
        skinTypeIds: urlState.skinTypeIds,
        skinConcernIds: urlState.skinConcernIds,
        productType: urlState.productType,
        priceRange: urlState.priceRange,
        recommended: urlState.recommended,
        onSale: urlState.onSale,
        inStockOnly: urlState.inStockOnly,
        ...overrides,
      });
      router.push(query ? `/${lang}/catalog?${query}` : `/${lang}/catalog`, { scroll: false });
    },
    [urlState, router, lang],
  );

  const toggleSkinTypeImmediate = useCallback(
    (id: number) => {
      const nextIds = urlState.skinTypeIds.includes(id)
        ? urlState.skinTypeIds.filter((item) => item !== id)
        : [...urlState.skinTypeIds, id];
      applyUrlOverrides({ skinTypeIds: nextIds });
    },
    [urlState.skinTypeIds, applyUrlOverrides],
  );

  const clearSkinTypesImmediate = useCallback(() => {
    if (urlState.skinTypeIds.length > 0) {
      applyUrlOverrides({ skinTypeIds: [] });
    }
  }, [urlState.skinTypeIds.length, applyUrlOverrides]);

  const toggleSkinConcernImmediate = useCallback(
    (id: number) => {
      const nextIds = urlState.skinConcernIds.includes(id)
        ? urlState.skinConcernIds.filter((item) => item !== id)
        : [...urlState.skinConcernIds, id];
      applyUrlOverrides({ skinConcernIds: nextIds });
    },
    [urlState.skinConcernIds, applyUrlOverrides],
  );

  const clearSkinConcernsImmediate = useCallback(() => {
    if (urlState.skinConcernIds.length > 0) {
      applyUrlOverrides({ skinConcernIds: [] });
    }
  }, [urlState.skinConcernIds.length, applyUrlOverrides]);

  const clearAllFilters = useCallback(() => pushCatalog(''), [pushCatalog]);

  const clearFilter = useCallback(
    (filterKey: keyof ProductFilters) => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete(filterKey as string);
      if (filterKey === 'categoryIds') params.delete('categoryId');
      params.delete('page');
      pushCatalog(params.toString());
    },
    [searchParams, pushCatalog],
  );

  // ── Filter chips ──────────────────────────────────────────────────────────
  const filterPills = useMemo(
    () => buildFilterPills(baseFilters, catalogFilters, lang),
    [baseFilters, catalogFilters, lang],
  );

  const handlePillRemove = useCallback(
    (pill: Pick<FilterPill, 'key'>) => {
      if (pill.key === 'price') {
        const params = new URLSearchParams(searchParams.toString());
        params.delete('minPrice');
        params.delete('maxPrice');
        params.delete('page');
        router.push(`/${lang}/catalog?${params.toString()}`);
      } else {
        clearFilter(pill.key as keyof ProductFilters);
      }
    },
    [clearFilter, searchParams, router, lang],
  );

  /** The shape the Filters component expects. */
  const filterState: FilterState = useMemo(
    () => ({
      q: searchQuery,
      setQ: setSearchQuery,
      brandIds: selectedBrandIds,
      setBrandIds: setSelectedBrandIds,
      categoryIds: selectedCategoryIds,
      setCategoryIds: setSelectedCategoryIds,
      onSale,
      setOnSale,
      price: priceRange,
      setPrice: setPriceRange,
      tags: selectedTags,
      setTags: setSelectedTags,
      skinTypeIds: selectedSkinTypeIds,
      setSkinTypeIds: setSelectedSkinTypeIds,
      skinConcernIds: selectedSkinConcernIds,
      setSkinConcernIds: setSelectedSkinConcernIds,
      productType: selectedProductType,
      setProductType: setSelectedProductType,
      recommended,
      setRecommended,
      inStockOnly,
      setInStockOnly,
    }),
    [
      searchQuery,
      selectedBrandIds,
      selectedCategoryIds,
      onSale,
      priceRange,
      selectedTags,
      selectedSkinTypeIds,
      selectedSkinConcernIds,
      selectedProductType,
      recommended,
      inStockOnly,
    ],
  );

  return {
    filterState,
    products: accumulatedProducts,
    total,
    catalogFilters,
    isLoading,
    isInitialLoading,
    isLoadingMore,
    hasMore,
    loadMore,
    isLoadingCatalogFilters,
    isLoadingFilters,
    error,
    applyFilters,
    clearAllFilters,
    clearFilter,
    handleSortChange,
    activeSkinTypeIds: urlState.skinTypeIds,
    activeSkinConcernIds: urlState.skinConcernIds,
    toggleSkinTypeImmediate,
    clearSkinTypesImmediate,
    toggleSkinConcernImmediate,
    clearSkinConcernsImmediate,
    filterPills,
    handlePillRemove,
    isFilterDrawerOpen,
    setIsFilterDrawerOpen,
    sortValue,
  };
}
