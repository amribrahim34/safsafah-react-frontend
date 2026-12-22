import type { CatalogFilterLists, FilterOption, FilterPill } from '@/types/api/catalog-filters.types';
import { DEFAULT_PRICE_RANGE, type BaseFilters } from './catalogUrl';
import { getFixedT } from '@/lib/i18n-helpers';
import { localizedName } from '@/lib/localized-name';

function optionName(option: FilterOption, isAr: boolean): string | undefined {
  return localizedName(option, isAr ? 'ar' : 'en') || undefined;
}

function findCategoryName(categories: FilterOption[], id: number, isAr: boolean): string | null {
  for (const cat of categories) {
    if (cat.id === id) return optionName(cat, isAr) ?? null;
    if (cat.children?.length) {
      const found = findCategoryName(cat.children, id, isAr);
      if (found) return found;
    }
  }
  return null;
}

/** "Brands: A, B", falling back to the raw ids when the names have not loaded yet. */
function listPill(
  key: keyof BaseFilters,
  title: string,
  ids: number[],
  nameOf: (id: number) => string | null | undefined,
): FilterPill {
  const names = ids.map(nameOf).filter(Boolean);
  return { key, label: `${title}: ${(names.length > 0 ? names : ids).join(', ')}`, value: ids };
}

/** The removable chips shown above the product grid, one for each active filter. */
export function buildFilterPills(
  filters: BaseFilters,
  lists: Pick<CatalogFilterLists, 'categories' | 'brands'> & Partial<CatalogFilterLists>,
  lang: 'ar' | 'en',
): FilterPill[] {
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'catalog');
  const pills: FilterPill[] = [];
  const nameFromList = (items: FilterOption[] | undefined) => (id: number) => {
    const match = items?.find((item) => item.id === id);
    return match ? optionName(match, isAr) : null;
  };

  if (filters.searchQuery) {
    pills.push({
      key: 'searchQuery',
      label: `${t('filterPills.search')}: ${filters.searchQuery}`,
      value: filters.searchQuery,
    });
  }
  if (filters.categoryIds?.length) {
    pills.push(
      listPill('categoryIds',t('filterPills.categories'), filters.categoryIds, (id) =>
        findCategoryName(lists.categories, id, isAr),
      ),
    );
  }
  if (filters.brandIds?.length) {
    pills.push(
      listPill('brandIds',t('filterPills.brands'), filters.brandIds, nameFromList(lists.brands)),
    );
  }
  // Skin and hair ids share one param each, so one chip covers both. It is titled for hair
  // when every chosen id is a hair one.
  const allHair = (ids: number[], hair: FilterOption[] | undefined) =>
    Boolean(hair?.length) && ids.every((id) => hair!.some((item) => item.id === id));
  if (filters.skinTypeIds?.length) {
    const ids = filters.skinTypeIds;
    pills.push(
      listPill(
        'skinTypeIds',
        allHair(ids, lists.hairTypes) ? t('filterPills.hairType') : t('filterPills.skinType'),
        ids,
        nameFromList([...(lists.skinTypes ?? []), ...(lists.hairTypes ?? [])]),
      ),
    );
  }
  if (filters.skinConcernIds?.length) {
    const ids = filters.skinConcernIds;
    pills.push(
      listPill(
        'skinConcernIds',
        allHair(ids, lists.hairConcerns) ? t('filterPills.hairConcern') : t('filterPills.skinConcern'),
        ids,
        nameFromList([...(lists.skinConcerns ?? []), ...(lists.hairConcerns ?? [])]),
      ),
    );
  }
  if (filters.productType) {
    const typeLabel = {
      skin: t('filters.productTypeSkin'),
      hair: t('filters.productTypeHair'),
      body: t('filters.productTypeBody'),
    }[filters.productType];
    pills.push({
      key: 'productType',
      label: `${t('filterPills.productType')}: ${typeLabel}`,
      value: filters.productType,
    });
  }
  if (filters.recommended) {
    pills.push({ key: 'recommended', label: t('filterPills.recommended'), value: true });
  }
  if (filters.sale) {
    pills.push({ key: 'sale', label: t('filterPills.discountOnly'), value: true });
  }
  if (filters.inStock) {
    pills.push({ key: 'inStock', label: t('filterPills.inStockOnly'), value: true });
  }
  if (filters.minPrice || filters.maxPrice) {
    const min = filters.minPrice || 0;
    const max = filters.maxPrice || DEFAULT_PRICE_RANGE[1];
    pills.push({ key: 'price', label: `${min}–${max} ${t('filterPills.egp')}`, value: { min, max } });
  }
  return pills;
}
