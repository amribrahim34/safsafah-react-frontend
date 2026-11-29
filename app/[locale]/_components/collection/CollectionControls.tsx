'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SlidersHorizontal, X } from 'lucide-react';
import type {
  CollectionFilterOptions,
  CollectionQueryState,
  FilterOptionItem,
} from '@/types/api/collection.types';

interface CollectionControlsProps {
  mode: 'category' | 'brand';
  basePath: string;
  locale: string;
  query: CollectionQueryState;
  filterOptions: CollectionFilterOptions;
  brandPrimary: string;
}

function dedupeOptionsById(items: FilterOptionItem[]): FilterOptionItem[] {
  const seen = new Set<number>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function flattenCategoryOptions(
  categories: FilterOptionItem[],
  isAr: boolean,
): Array<{ id: number; label: string; isChild: boolean }> {
  const nestedChildIds = new Set<number>();
  for (const cat of categories) {
    for (const child of cat.children ?? []) {
      nestedChildIds.add(child.id);
    }
  }

  const seenIds = new Set<number>();
  const result: Array<{ id: number; label: string; isChild: boolean }> = [];
  for (const cat of categories) {
    if (nestedChildIds.has(cat.id) || seenIds.has(cat.id)) continue;
    seenIds.add(cat.id);
    result.push({ id: cat.id, label: isAr ? cat.nameAr : cat.nameEn, isChild: false });
    if (cat.children?.length) {
      for (const child of cat.children) {
        if (seenIds.has(child.id)) continue;
        seenIds.add(child.id);
        result.push({
          id: child.id,
          label: isAr ? child.nameAr : child.nameEn,
          isChild: true,
        });
      }
    }
  }
  return result;
}

function buildQueryUrl(basePath: string, nextState: CollectionQueryState): string {
  const params = new URLSearchParams();
  if (nextState.brandIds.length > 0) params.set('brandIds', nextState.brandIds.join(','));
  if (nextState.categoryIds.length > 0) {
    params.set('categoryIds', nextState.categoryIds.join(','));
  }
  if (nextState.skinTypeIds.length > 0) {
    params.set('skinTypeIds', nextState.skinTypeIds.join(','));
  }
  if (nextState.skinConcernIds.length > 0) {
    params.set('skinConcernIds', nextState.skinConcernIds.join(','));
  }
  if (nextState.minPrice !== undefined) params.set('minPrice', String(nextState.minPrice));
  if (nextState.maxPrice !== undefined) params.set('maxPrice', String(nextState.maxPrice));
  if (nextState.sale) params.set('sale', 'true');

  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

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

  const uniqueBrands = useMemo(
    () => dedupeOptionsById(filterOptions.brands),
    [filterOptions.brands],
  );
  const flatCategories = useMemo(
    () => flattenCategoryOptions(filterOptions.categories, isAr),
    [filterOptions.categories, isAr],
  );
  const uniqueSkinTypes = useMemo(
    () => dedupeOptionsById(filterOptions.skinTypes),
    [filterOptions.skinTypes],
  );
  const uniqueSkinConcerns = useMemo(
    () => dedupeOptionsById(filterOptions.skinConcerns),
    [filterOptions.skinConcerns],
  );

  const toggleId = (list: number[], id: number, setter: (next: number[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const navigateWith = (nextState: CollectionQueryState) => {
    router.push(buildQueryUrl(basePath, nextState));
  };

  const handleApplyFilters = () => {
    const parsedMin = minPrice.trim() ? Number(minPrice) : undefined;
    const parsedMax = maxPrice.trim() ? Number(maxPrice) : undefined;
    setIsFiltersOpen(false);
    navigateWith({
      brandIds: mode === 'category' ? brandIds : [],
      categoryIds: mode === 'brand' ? categoryIds : [],
      skinTypeIds,
      skinConcernIds,
      minPrice:
        parsedMin !== undefined && Number.isFinite(parsedMin) && parsedMin >= 0
          ? parsedMin
          : undefined,
      maxPrice:
        parsedMax !== undefined && Number.isFinite(parsedMax) && parsedMax >= 0
          ? parsedMax
          : undefined,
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
    navigateWith({
      brandIds: [],
      categoryIds: [],
      skinTypeIds: [],
      skinConcernIds: [],
      minPrice: undefined,
      maxPrice: undefined,
      sale: false,
    });
  };

  const activeFilterCount =
    (mode === 'category' ? query.brandIds.length : query.categoryIds.length) +
    query.skinTypeIds.length +
    query.skinConcernIds.length +
    (query.minPrice !== undefined || query.maxPrice !== undefined ? 1 : 0) +
    (query.sale ? 1 : 0);

  const activePills = useMemo(() => {
    const pills: Array<{ key: string; label: string; onRemove: () => void }> = [];

    if (mode === 'category') {
      for (const id of query.brandIds) {
        const match = filterOptions.brands.find((b) => b.id === id);
        if (match) {
          pills.push({
            key: `brand-${id}`,
            label: isAr ? match.nameAr : match.nameEn,
            onRemove: () =>
              navigateWith({
                ...query,
                brandIds: query.brandIds.filter((x) => x !== id),
              }),
          });
        }
      }
    } else {
      for (const id of query.categoryIds) {
        const match = flatCategories.find((c) => c.id === id);
        if (match) {
          pills.push({
            key: `cat-${id}`,
            label: match.label,
            onRemove: () =>
              navigateWith({
                ...query,
                categoryIds: query.categoryIds.filter((x) => x !== id),
              }),
          });
        }
      }
    }

    for (const id of query.skinTypeIds) {
      const match = filterOptions.skinTypes.find((st) => st.id === id);
      if (match) {
        pills.push({
          key: `st-${id}`,
          label: isAr ? match.nameAr : match.nameEn,
          onRemove: () =>
            navigateWith({
              ...query,
              skinTypeIds: query.skinTypeIds.filter((x) => x !== id),
            }),
        });
      }
    }

    for (const id of query.skinConcernIds) {
      const match = filterOptions.skinConcerns.find((sc) => sc.id === id);
      if (match) {
        pills.push({
          key: `sc-${id}`,
          label: isAr ? match.nameAr : match.nameEn,
          onRemove: () =>
            navigateWith({
              ...query,
              skinConcernIds: query.skinConcernIds.filter((x) => x !== id),
            }),
        });
      }
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      pills.push({
        key: 'price',
        label: `${query.minPrice ?? 0}–${query.maxPrice ?? '∞'} ${isAr ? 'ج.م' : 'EGP'}`,
        onRemove: () =>
          navigateWith({ ...query, minPrice: undefined, maxPrice: undefined }),
      });
    }

    if (query.sale) {
      pills.push({
        key: 'sale',
        label: isAr ? 'عروض وتخفيضات' : 'On Sale',
        onRemove: () => navigateWith({ ...query, sale: false }),
      });
    }

    return pills;
  }, [mode, query, filterOptions, flatCategories, isAr]);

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
          <span>{isAr ? 'تصفية المنتجات' : 'Filters'}</span>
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
            {isAr ? 'مسح الكل' : 'Clear all'}
          </button>
        </div>
      )}

      {isFiltersOpen && (
        <div className="mt-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {mode === 'category' && uniqueBrands.length > 0 && (
              <div>
                <div className="mb-2 text-sm font-bold text-neutral-800">
                  {isAr ? 'العلامة التجارية' : 'Brand'}
                </div>
                <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-xl border border-neutral-200 bg-white p-2.5">
                  {uniqueBrands.map((brand) => (
                    <label
                      key={`brand-${brand.id}`}
                      className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700"
                    >
                      <input
                        type="checkbox"
                        checked={brandIds.includes(brand.id)}
                        onChange={() => toggleId(brandIds, brand.id, setBrandIds)}
                        style={{ accentColor: brandPrimary }}
                      />
                      <span>{isAr ? brand.nameAr : brand.nameEn}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {mode === 'brand' && flatCategories.length > 0 && (
              <div>
                <div className="mb-2 text-sm font-bold text-neutral-800">
                  {isAr ? 'الفئة' : 'Category'}
                </div>
                <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-xl border border-neutral-200 bg-white p-2.5">
                  {flatCategories.map((cat) => (
                    <label
                      key={`cat-${cat.id}`}
                      className={`flex cursor-pointer items-center gap-2 text-sm text-neutral-700 ${
                        cat.isChild ? 'ms-3' : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={categoryIds.includes(cat.id)}
                        onChange={() => toggleId(categoryIds, cat.id, setCategoryIds)}
                        style={{ accentColor: brandPrimary }}
                      />
                      <span>{cat.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {uniqueSkinTypes.length > 0 && (
              <div>
                <div className="mb-2 text-sm font-bold text-neutral-800">
                  {isAr ? 'نوع البشرة' : 'Skin Type'}
                </div>
                <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-xl border border-neutral-200 bg-white p-2.5">
                  {uniqueSkinTypes.map((st) => (
                    <label
                      key={`st-${st.id}`}
                      className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700"
                    >
                      <input
                        type="checkbox"
                        checked={skinTypeIds.includes(st.id)}
                        onChange={() => toggleId(skinTypeIds, st.id, setSkinTypeIds)}
                        style={{ accentColor: brandPrimary }}
                      />
                      <span>{isAr ? st.nameAr : st.nameEn}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {uniqueSkinConcerns.length > 0 && (
              <div>
                <div className="mb-2 text-sm font-bold text-neutral-800">
                  {isAr ? 'مشاكل البشرة' : 'Skin Concern'}
                </div>
                <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-xl border border-neutral-200 bg-white p-2.5">
                  {uniqueSkinConcerns.map((sc) => (
                    <label
                      key={`sc-${sc.id}`}
                      className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700"
                    >
                      <input
                        type="checkbox"
                        checked={skinConcernIds.includes(sc.id)}
                        onChange={() =>
                          toggleId(skinConcernIds, sc.id, setSkinConcernIds)
                        }
                        style={{ accentColor: brandPrimary }}
                      />
                      <span>{isAr ? sc.nameAr : sc.nameEn}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <div className="mb-2 text-sm font-bold text-neutral-800">
                  {isAr ? 'السعر (ج.م)' : 'Price (EGP)'}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder={isAr ? 'من' : 'Min'}
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder={isAr ? 'إلى' : 'Max'}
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
                <span>{isAr ? 'عروض وتخفيضات فقط' : 'Discounted items only'}</span>
              </label>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-neutral-700 hover:bg-neutral-100"
            >
              {isAr ? 'إعادة ضبط' : 'Reset'}
            </button>
            <button
              type="button"
              onClick={handleApplyFilters}
              className="rounded-xl px-5 py-2 text-sm font-semibold text-white hover:opacity-90"
              style={{ backgroundColor: brandPrimary }}
            >
              {isAr ? 'تطبيق الفلاتر' : 'Apply filters'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
