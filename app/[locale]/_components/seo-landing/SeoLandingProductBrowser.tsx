'use client';

import { useCallback, useMemo, useState } from 'react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import ProductCard from '@/components/products/ProductCard';
import { BRAND } from '@/content/brand';
import type { ListingProduct } from '@/lib/slim-product';
import { getFixedT } from '@/lib/i18n-helpers';

interface SeoLandingProductBrowserProps {
  products: ListingProduct[];
  totalCount: number;
  locale: 'ar' | 'en';
}

type PricePreset = 'all' | 'under_300' | '300_600' | '600_plus' | 'custom';
type SortOption = 'featured' | 'price_asc' | 'price_desc';

interface FilterItem {
  id: number;
  label: string;
}

function getEffectivePrice(product: ListingProduct): number {
  return Number(product.finalPrice ?? product.price ?? 0);
}

export default function SeoLandingProductBrowser({
  products,
  totalCount,
  locale,
}: SeoLandingProductBrowserProps) {
  const isAr = locale === 'ar';
  const t = getFixedT(locale, 'seoLanding');

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | 'all'>('all');
  const [selectedSkinTypeId, setSelectedSkinTypeId] = useState<number | 'all'>('all');
  const [selectedHairTypeId, setSelectedHairTypeId] = useState<number | 'all'>('all');
  const [pricePreset, setPricePreset] = useState<PricePreset>('all');
  const [minPriceInput, setMinPriceInput] = useState<string>('');
  const [maxPriceInput, setMaxPriceInput] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  // Derive available categories and skin types strictly from the loaded products.
  const categoryOptions = useMemo<FilterItem[]>(() => {
    const map = new Map<number, string>();
    for (const product of products) {
      const cats = [
        ...(Array.isArray(product.categories) ? product.categories : []),
        ...(product.category ? [product.category] : []),
      ];
      for (const cat of cats) {
        if (!cat || typeof cat.id !== 'number') continue;
        const label =
          (isAr ? cat.nameAr : cat.nameEn)?.trim() || cat.nameEn || cat.nameAr;
        if (label && !map.has(cat.id)) {
          map.set(cat.id, label);
        }
      }
    }
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [products, isAr]);

  // Skin types come from skin and body products, hair types from hair products: each list only
  // holds its own values, so a page with both kinds of product shows both filters.
  const typeOptionsFrom = useCallback(
    (pick: (product: ListingProduct) => ListingProduct['skinTypes']): FilterItem[] => {
      const map = new Map<number, string>();
      for (const product of products) {
        for (const st of pick(product) ?? []) {
          if (!st || typeof st.id !== 'number') continue;
          const label =
            (isAr ? st.nameAr : st.nameEn)?.trim() || st.nameEn || st.nameAr;
          if (label && !map.has(st.id)) {
            map.set(st.id, label);
          }
        }
      }
      return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
    },
    [products, isAr],
  );
  const skinTypeOptions = useMemo(() => typeOptionsFrom((p) => p.skinTypes), [typeOptionsFrom]);
  const hairTypeOptions = useMemo(() => typeOptionsFrom((p) => p.hairTypes), [typeOptionsFrom]);

  const filteredProducts = useMemo(() => {
    const parsedMin = minPriceInput.trim() ? Number(minPriceInput) : undefined;
    const parsedMax = maxPriceInput.trim() ? Number(maxPriceInput) : undefined;

    const result = products.filter((product) => {
      if (selectedCategoryId !== 'all') {
        const cats = [
          ...(Array.isArray(product.categories) ? product.categories : []),
          ...(product.category ? [product.category] : []),
        ];
        if (!cats.some((c) => c?.id === selectedCategoryId)) {
          return false;
        }
      }

      if (selectedSkinTypeId !== 'all') {
        const types = product.skinTypes ?? [];
        if (!types.some((st) => st?.id === selectedSkinTypeId)) {
          return false;
        }
      }

      if (selectedHairTypeId !== 'all') {
        const types = product.hairTypes ?? [];
        if (!types.some((ht) => ht?.id === selectedHairTypeId)) {
          return false;
        }
      }

      const price = getEffectivePrice(product);
      if (pricePreset === 'under_300' && price >= 300) return false;
      if (pricePreset === '300_600' && (price < 300 || price > 600)) return false;
      if (pricePreset === '600_plus' && price <= 600) return false;
      if (pricePreset === 'custom') {
        if (parsedMin !== undefined && Number.isFinite(parsedMin) && price < parsedMin) {
          return false;
        }
        if (parsedMax !== undefined && Number.isFinite(parsedMax) && price > parsedMax) {
          return false;
        }
      }

      return true;
    });

    if (sortBy === 'price_asc') {
      return [...result].sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    }
    if (sortBy === 'price_desc') {
      return [...result].sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    }
    return result;
  }, [
    products,
    selectedCategoryId,
    selectedSkinTypeId,
    selectedHairTypeId,
    pricePreset,
    minPriceInput,
    maxPriceInput,
    sortBy,
  ]);

  const hasActiveFilters =
    selectedCategoryId !== 'all' ||
    selectedSkinTypeId !== 'all' ||
    selectedHairTypeId !== 'all' ||
    pricePreset !== 'all' ||
    sortBy !== 'featured';

  const handleReset = () => {
    setSelectedCategoryId('all');
    setSelectedSkinTypeId('all');
    setSelectedHairTypeId('all');
    setPricePreset('all');
    setMinPriceInput('');
    setMaxPriceInput('');
    setSortBy('featured');
  };

  const handlePricePresetChange = (next: PricePreset) => {
    setPricePreset(next);
    if (next !== 'custom') {
      setMinPriceInput('');
      setMaxPriceInput('');
    }
  };

  const displayCount = hasActiveFilters ? filteredProducts.length : totalCount || products.length;

  return (
    <section className="mt-6" aria-labelledby="landing-products-heading">
      {/* Header + Quick Filter Bar (Client state only — no indexable filter URLs) */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-3 sm:p-4 shadow-xs mb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#007F75]" aria-hidden="true" />
            <h2
              id="landing-products-heading"
              className="text-base sm:text-lg font-extrabold text-[#2C2C2C]"
            >
              {isAr
                ? `المنتجات المتوفرة (${displayCount.toLocaleString('ar-EG')})`
                : `Available Products (${displayCount.toLocaleString('en-EG')})`}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Sort */}
            <label className="sr-only" htmlFor="seo-landing-sort">
              {t('seoLandingProductBrowser.sort')}
            </label>
            <select
              id="seo-landing-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-xl border border-neutral-200 bg-[#FAF7F2] px-3 py-1.5 text-xs sm:text-sm font-medium text-[#2C2C2C] focus:border-[#007F75] focus:outline-none"
            >
              <option value="featured">{t('seoLandingProductBrowser.featured')}</option>
              <option value="price_asc">{t('seoLandingProductBrowser.priceLowToHigh')}</option>
              <option value="price_desc">{t('seoLandingProductBrowser.priceHighToLow')}</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-xl border border-[#288880]/30 bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#007F75] hover:bg-[#288880]/10 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t('seoLandingProductBrowser.reset')}</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Controls */}
        <div className="mt-3 pt-3 border-t border-neutral-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {/* Category Filter */}
          {categoryOptions.length > 0 && (
            <div>
              <label
                htmlFor="seo-filter-category"
                className="block text-xs font-semibold text-neutral-600 mb-1"
              >
                {t('seoLandingProductBrowser.productCategory')}
              </label>
              <select
                id="seo-filter-category"
                value={selectedCategoryId === 'all' ? 'all' : String(selectedCategoryId)}
                onChange={(e) =>
                  setSelectedCategoryId(
                    e.target.value === 'all' ? 'all' : Number(e.target.value),
                  )
                }
                className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-[#2C2C2C] focus:border-[#007F75] focus:outline-none"
              >
                <option value="all">{t('seoLandingProductBrowser.allCategories')}</option>
                {categoryOptions.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Skin Type Filter */}
          {skinTypeOptions.length > 0 && (
            <div>
              <label
                htmlFor="seo-filter-skin-type"
                className="block text-xs font-semibold text-neutral-600 mb-1"
              >
                {t('seoLandingProductBrowser.skinType')}
              </label>
              <select
                id="seo-filter-skin-type"
                value={selectedSkinTypeId === 'all' ? 'all' : String(selectedSkinTypeId)}
                onChange={(e) =>
                  setSelectedSkinTypeId(
                    e.target.value === 'all' ? 'all' : Number(e.target.value),
                  )
                }
                className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-[#2C2C2C] focus:border-[#007F75] focus:outline-none"
              >
                <option value="all">{t('seoLandingProductBrowser.allSkinTypes')}</option>
                {skinTypeOptions.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Hair Type Filter */}
          {hairTypeOptions.length > 0 && (
            <div>
              <label
                htmlFor="seo-filter-hair-type"
                className="block text-xs font-semibold text-neutral-600 mb-1"
              >
                {t('seoLandingProductBrowser.hairType')}
              </label>
              <select
                id="seo-filter-hair-type"
                value={selectedHairTypeId === 'all' ? 'all' : String(selectedHairTypeId)}
                onChange={(e) =>
                  setSelectedHairTypeId(
                    e.target.value === 'all' ? 'all' : Number(e.target.value),
                  )
                }
                className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-[#2C2C2C] focus:border-[#007F75] focus:outline-none"
              >
                <option value="all">{t('seoLandingProductBrowser.allHairTypes')}</option>
                {hairTypeOptions.map((ht) => (
                  <option key={ht.id} value={ht.id}>
                    {ht.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Price Range (EGP) */}
          <div className="sm:col-span-2 lg:col-span-1">
            <span className="block text-xs font-semibold text-neutral-600 mb-1">
              {t('seoLandingProductBrowser.priceRangeEgp')}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: t('seoLandingProductBrowser.all') },
                  { id: 'under_300', label: t('seoLandingProductBrowser.priceUnder300') },
                  { id: '300_600', label: t('seoLandingProductBrowser.price300To600') },
                  { id: '600_plus', label: t('seoLandingProductBrowser.priceOver600') },
                ] as const
              ).map((preset) => {
                const active = pricePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePricePresetChange(preset.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#007F75] text-white'
                        : 'bg-[#FAF7F2] text-[#2C2C2C] border border-neutral-200 hover:border-[#288880]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}

              <div className="flex items-center gap-1 ms-auto">
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  aria-label={t('seoLandingProductBrowser.minPriceEgp')}
                  placeholder={t('seoLandingProductBrowser.min')}
                  value={minPriceInput}
                  onChange={(e) => {
                    setPricePreset('custom');
                    setMinPriceInput(e.target.value);
                  }}
                  className="w-16 rounded-lg border border-neutral-200 px-2 py-1 text-xs text-[#2C2C2C] focus:border-[#007F75] focus:outline-none"
                />
                <span className="text-xs text-neutral-400">–</span>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  aria-label={t('seoLandingProductBrowser.maxPriceEgp')}
                  placeholder={t('seoLandingProductBrowser.max')}
                  value={maxPriceInput}
                  onChange={(e) => {
                    setPricePreset('custom');
                    setMaxPriceInput(e.target.value);
                  }}
                  className="w-16 rounded-lg border border-neutral-200 px-2 py-1 text-xs text-[#2C2C2C] focus:border-[#007F75] focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {filteredProducts.map((p, index) => (
            <ProductCard
              key={p.id}
              id={p.id}
              slugAr={p.slugAr}
              slugEn={p.slugEn}
              nameAr={p.nameAr}
              nameEn={p.nameEn}
              brandId={p.brand?.id}
              brandSlug={p.brand?.slug}
              brandNameAr={p.brand?.nameAr}
              brandNameEn={p.brand?.nameEn}
              price={p.price}
              originalPrice={p.originalPrice}
              discount={p.discount}
              discountPercentage={p.discountPercentage}
              finalPrice={p.finalPrice}
              rating={p.rating ?? p.averageRating ?? 0}
              image={p.image}
              priority={index < 4}
              isRecommended={p.isRecommended}
              isInWishlist={p.isInWishlist}
              inStock={p.inStock}
              stock={p.stock}
              showStockBadge
              brand={BRAND}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-neutral-200 bg-[#FAF7F2] py-12 px-4 text-center">
          <p className="text-sm sm:text-base font-medium text-[#2C2C2C]">
            {t('seoLandingProductBrowser.noProductsMatchTheSelected')}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#007F75] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t('seoLandingProductBrowser.showAllProducts')}</span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
