'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import type { CollectionFilterOptions, CollectionQueryState } from '@/types/api/collection.types';
import FilterCheckboxGroup from './FilterCheckboxGroup';
import {
  buildActivePills,
  buildQueryUrl,
  countActiveFilters,
  dedupeOptionsById,
  flattenCategoryOptions,
  toCheckboxOptions,
} from './filterOptions';
import { getFixedT } from '@/lib/i18n-helpers';

interface CollectionControlsProps {
  mode: 'category' | 'brand';
  basePath: string;
  locale: string;
  query: CollectionQueryState;
  filterOptions: CollectionFilterOptions;
  brandPrimary: string;
}

const EMPTY_QUERY: CollectionQueryState = {
  brandIds: [],
  categoryIds: [],
  skinTypeIds: [],
  skinConcernIds: [],
  minPrice: undefined,
  maxPrice: undefined,
  sale: false,
};

const toggleInList = (list: number[], id: number) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

/** Parses a price box. Empty, negative and non-numeric input mean "no limit". */
function parsePrice(raw: string): number | undefined {
  if (!raw.trim()) return undefined;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : undefined;
}

/** Filter button, removable chips for applied filters, and the expandable filter panel. */
export default function CollectionControls({
  mode,
  basePath,
  locale,
  query,
  filterOptions,
  brandPrimary,
}: CollectionControlsProps) {
  const router = useRouter();
  const isAr = locale === 'ar';
  const t = getFixedT(locale, 'catalog');

  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [brandIds, setBrandIds] = useState<number[]>(query.brandIds);
  const [categoryIds, setCategoryIds] = useState<number[]>(query.categoryIds);
  const [skinTypeIds, setSkinTypeIds] = useState<number[]>(query.skinTypeIds);
  const [skinConcernIds, setSkinConcernIds] = useState<number[]>(query.skinConcernIds);
  const [minPrice, setMinPrice] = useState<string>(
    query.minPrice !== undefined ? String(query.minPrice) : '',
  );
  const [maxPrice, setMaxPrice] = useState<string>(
    query.maxPrice !== undefined ? String(query.maxPrice) : '',
  );
  const [sale, setSale] = useState<boolean>(query.sale);

  const brandOptions = useMemo(
    () => toCheckboxOptions(dedupeOptionsById(filterOptions.brands), isAr),
    [filterOptions.brands, isAr],
  );
  const categoryOptions = useMemo(
    () => flattenCategoryOptions(filterOptions.categories, isAr),
    [filterOptions.categories, isAr],
  );
  const skinTypeOptions = useMemo(
    () => toCheckboxOptions(dedupeOptionsById(filterOptions.skinTypes), isAr),
    [filterOptions.skinTypes, isAr],
  );
  const skinConcernOptions = useMemo(
    () => toCheckboxOptions(dedupeOptionsById(filterOptions.skinConcerns), isAr),
    [filterOptions.skinConcerns, isAr],
  );
  // Hair groups toggle the same id lists as the skin ones: both live in the same tables.
  const hairTypeOptions = useMemo(
    () => toCheckboxOptions(dedupeOptionsById(filterOptions.hairTypes ?? []), isAr),
    [filterOptions.hairTypes, isAr],
  );
  const hairConcernOptions = useMemo(
    () => toCheckboxOptions(dedupeOptionsById(filterOptions.hairConcerns ?? []), isAr),
    [filterOptions.hairConcerns, isAr],
  );

  const navigateWith = (nextState: CollectionQueryState) => {
    router.push(buildQueryUrl(basePath, nextState));
  };

  const handleApplyFilters = () => {
    setIsFiltersOpen(false);
    navigateWith({
      brandIds: mode === 'category' ? brandIds : [],
      categoryIds: mode === 'brand' ? categoryIds : [],
      skinTypeIds,
      skinConcernIds,
      minPrice: parsePrice(minPrice),
      maxPrice: parsePrice(maxPrice),
      sale,
    });
  };

  const handleResetFilters = () => {
    setBrandIds([]);
    setCategoryIds([]);
    setSkinTypeIds([]);
    setSkinConcernIds([]);
    setMinPrice('');
    setMaxPrice('');
    setSale(false);
    setIsFiltersOpen(false);
    navigateWith(EMPTY_QUERY);
  };

  const activeFilterCount = countActiveFilters(mode, query);
  const activePills = buildActivePills({
    mode,
    query,
    filterOptions,
    flatCategories: categoryOptions,
    lang: locale,
    apply: navigateWith,
  });

  return (
    <div className="mb-5">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setIsFiltersOpen((prev) => !prev)}
          aria-expanded={isFiltersOpen}
          className="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors hover:bg-neutral-50"
          style={{ borderColor: brandPrimary, color: brandPrimary }}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          <span>{t('collectionControls.filters')}</span>
          {activeFilterCount > 0 && (
            <span
              className="rounded-full px-2 py-0.5 text-xs text-white"
              style={{ backgroundColor: brandPrimary }}
            >
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {activePills.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {activePills.map((pill) => (
            <button
              key={pill.key}
              type="button"
              onClick={pill.onRemove}
              className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-800 hover:bg-neutral-200"
            >
              <span>{pill.label}</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ))}
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs font-semibold text-[#237971] underline underline-offset-2"
          >
            {t('collectionControls.clearAll')}
          </button>
        </div>
      )}

      {isFiltersOpen && (
        <div className="mt-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {mode === 'category' && brandOptions.length > 0 && (
              <FilterCheckboxGroup
                title={t('collectionControls.brand')}
                options={brandOptions}
                selectedIds={brandIds}
                onToggle={(id) => setBrandIds((prev) => toggleInList(prev, id))}
                accentColor={brandPrimary}
              />
            )}
            {mode === 'brand' && categoryOptions.length > 0 && (
              <FilterCheckboxGroup
                title={t('collectionControls.category')}
                options={categoryOptions}
                selectedIds={categoryIds}
                onToggle={(id) => setCategoryIds((prev) => toggleInList(prev, id))}
                accentColor={brandPrimary}
              />
            )}
            {skinTypeOptions.length > 0 && (
              <FilterCheckboxGroup
                title={t('collectionControls.skinType')}
                options={skinTypeOptions}
                selectedIds={skinTypeIds}
                onToggle={(id) => setSkinTypeIds((prev) => toggleInList(prev, id))}
                accentColor={brandPrimary}
              />
            )}
            {skinConcernOptions.length > 0 && (
              <FilterCheckboxGroup
                title={t('collectionControls.skinConcern')}
                options={skinConcernOptions}
                selectedIds={skinConcernIds}
                onToggle={(id) => setSkinConcernIds((prev) => toggleInList(prev, id))}
                accentColor={brandPrimary}
              />
            )}
            {hairTypeOptions.length > 0 && (
              <FilterCheckboxGroup
                title={t('collectionControls.hairType')}
                options={hairTypeOptions}
                selectedIds={skinTypeIds}
                onToggle={(id) => setSkinTypeIds((prev) => toggleInList(prev, id))}
                accentColor={brandPrimary}
              />
            )}
            {hairConcernOptions.length > 0 && (
              <FilterCheckboxGroup
                title={t('collectionControls.hairConcern')}
                options={hairConcernOptions}
                selectedIds={skinConcernIds}
                onToggle={(id) => setSkinConcernIds((prev) => toggleInList(prev, id))}
                accentColor={brandPrimary}
              />
            )}

            <div className="space-y-3">
              <div>
                <div className="mb-2 text-sm font-bold text-neutral-800">
                  {t('collectionControls.priceEgp')}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder={t('collectionControls.min')}
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder={t('collectionControls.max')}
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-neutral-800">
                <input
                  type="checkbox"
                  checked={sale}
                  onChange={(e) => setSale(e.target.checked)}
                  style={{ accentColor: brandPrimary }}
                />
                <span>{t('collectionControls.discountedItemsOnly')}</span>
              </label>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-100"
            >
              {t('collectionControls.reset')}
            </button>
            <button
              type="button"
              onClick={handleApplyFilters}
              className="rounded-xl px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
              style={{ backgroundColor: brandPrimary }}
            >
              {t('collectionControls.applyFilters')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
