'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useLocale } from '@/lib/locale-navigation';
import { useDir } from '@/hooks/useDir';
import { BRAND } from '@/content/brand';
import { getFixedT } from '@/lib/i18n-helpers';
import ProductGrid from '@/components/products/ProductGrid';
import SearchBoxes from '@/components/boxes/SearchBoxes';
import FloatingCart from '@/components/appchrome/FloatingCart';
import ResultsMeta from '@/components/catalog/resultmeta/ResultsMeta';
import FilterPillBar from '@/components/catalog/filters/FilterPillBar';

import { useCatalogFilters } from '../_hooks/useCatalogFilters';
import MobileQuickFilters from './MobileQuickFilters';
import MobileFilterDrawer from './MobileFilterDrawer';
import DesktopFilterSidebar from './DesktopFilterSidebar';
import CatalogLoading from './CatalogLoading';

export default function CatalogClient() {
  return (
    <Suspense fallback={<CatalogLoading />}>
      <CatalogPageContent />
    </Suspense>
  );
}

function CatalogPageContent() {
  const locale = useLocale();
  const t = getFixedT(locale, 'catalog');
  useDir();

  const {
    filterState,
    products,
    total,
    catalogFilters,
    isLoading,
    isInitialLoading,
    isLoadingMore,
    isLoadingFilters,
    hasMore,
    loadMore,
    error,
    applyFilters,
    clearAllFilters,
    filterPills,
    handlePillRemove,
    isFilterDrawerOpen,
    setIsFilterDrawerOpen,
    activeSkinTypeIds,
    activeSkinConcernIds,
    toggleSkinTypeImmediate,
    clearSkinTypesImmediate,
    toggleSkinConcernImmediate,
    clearSkinConcernsImmediate,
  } = useCatalogFilters(locale);

  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          loadMore();
        }
      },
      { rootMargin: '200px' },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, isLoading, loadMore]);

  const extraActiveCount = filterPills.filter(
    (pill) => pill.key !== 'skinTypeIds' && pill.key !== 'skinConcernIds',
  ).length;

  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-900">
      {/* Mobile quick filters directly below the search bar */}
      <MobileQuickFilters
        lang={locale}
        brand={BRAND}
        skinTypes={catalogFilters.skinTypes}
        skinConcerns={catalogFilters.skinConcerns}
        selectedSkinTypeIds={activeSkinTypeIds}
        selectedSkinConcernIds={activeSkinConcernIds}
        isLoadingFilters={isLoadingFilters}
        extraActiveCount={extraActiveCount}
        totalActiveCount={filterPills.length}
        onToggleSkinType={toggleSkinTypeImmediate}
        onClearSkinTypes={clearSkinTypesImmediate}
        onToggleSkinConcern={toggleSkinConcernImmediate}
        onClearSkinConcerns={clearSkinConcernsImmediate}
        onOpenDrawer={() => setIsFilterDrawerOpen(true)}
        onClearAll={clearAllFilters}
      />

      {/* Page title (and inline mobile results count) */}
      <section className="mx-auto w-full max-w-7xl px-2.5 pt-3 sm:px-4 md:pt-6">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-xl font-extrabold md:text-3xl">
            {t('catalogPage.products')}
          </h1>
          {!isInitialLoading && !error && (
            <ResultsMeta
              lang={locale}
              count={products.length}
              total={total}
              className="text-xs text-neutral-500 md:hidden"
            />
          )}
        </div>
      </section>

      {/* Filters + Results */}
      <section className="mx-auto w-full max-w-7xl px-2.5 py-3 sm:px-4 md:py-4">
        <MobileFilterDrawer
          isOpen={isFilterDrawerOpen}
          onClose={() => setIsFilterDrawerOpen(false)}
          lang={locale}
          brand={BRAND}
          catalogFilters={catalogFilters}
          filterState={filterState}
          onApply={applyFilters}
          onClearAll={clearAllFilters}
          hasActiveFilters={filterPills.length > 0}
        />

        <div className="grid md:grid-cols-[280px_1fr] gap-6">
          <DesktopFilterSidebar
            lang={locale}
            brand={BRAND}
            catalogFilters={catalogFilters}
            filterState={filterState}
            onApply={applyFilters}
          />

          <main>
            {isInitialLoading && (
              <div className="text-center py-10">
                <p className="text-lg">{t('catalogPage.loadingProducts')}</p>
              </div>
            )}

            {error && (
              <div className="text-center py-10">
                <p className="text-red-600 text-lg">{error}</p>
              </div>
            )}

            {!isInitialLoading && !error && (
              <>
                <ResultsMeta
                  lang={locale}
                  count={products.length}
                  total={total}
                  className="hidden md:block mb-3 text-sm text-neutral-600"
                />
                <FilterPillBar
                  pills={filterPills}
                  onClear={handlePillRemove}
                  onClearAll={clearAllFilters}
                  brand={BRAND}
                  lang={locale}
                />
                <SearchBoxes query={filterState.q ?? ''} lang={locale} />
                <ProductGrid products={products} brand={BRAND} />

                {/* Sentinel — IntersectionObserver triggers loadMore when this enters the viewport */}
                <div ref={sentinelRef} className="h-4" />

                {isLoadingMore && (
                  <div className="flex justify-center py-6">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900" />
                  </div>
                )}

                {!hasMore && products.length > 0 && (
                  <p className="text-center text-sm text-neutral-500 py-6">
                    {t('catalogPage.noMoreProducts')}
                  </p>
                )}
              </>
            )}
          </main>
        </div>
      </section>
      <FloatingCart brand={BRAND} />
    </div>
  );
}
