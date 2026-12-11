import { DEFAULT_PRICE_RANGE, type BaseFilters } from './catalogUrl';

/** A filter option as the API returns it; some lists use snake_case names. */
interface FilterOption {
  id: number;
  nameAr?: string;
  nameEn?: string;
  name_ar?: string;
  name_en?: string;
  children?: FilterOption[];
}

export interface CatalogFilterLists {
  categories: FilterOption[];
  brands: FilterOption[];
  skinTypes?: FilterOption[];
  skinConcerns?: FilterOption[];
}

export interface FilterPill {
  key: string;
  label: string;
  value: unknown;
}

function optionName(option: FilterOption, isAr: boolean): string | undefined {
  return isAr ? option.nameAr || option.name_ar : option.nameEn || option.name_en;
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
  lists: CatalogFilterLists,
  lang: 'ar' | 'en',
): FilterPill[] {
  const isAr = lang === 'ar';
  const pills: FilterPill[] = [];
  const nameFromList = (items: FilterOption[] | undefined) => (id: number) => {
    const match = items?.find((item) => item.id === id);
    return match ? optionName(match, isAr) : null;
  };

  if (filters.searchQuery) {
    pills.push({
      key: 'searchQuery',
      label: `${isAr ? 'بحث' : 'Search'}: ${filters.searchQuery}`,
      value: filters.searchQuery,
    });
  }
  if (filters.categoryIds?.length) {
    pills.push(
      listPill('categoryIds', isAr ? 'الفئات' : 'Categories', filters.categoryIds, (id) =>
        findCategoryName(lists.categories, id, isAr),
      ),
    );
  }
  if (filters.brandIds?.length) {
    pills.push(
      listPill('brandIds', isAr ? 'العلامات التجارية' : 'Brands', filters.brandIds, nameFromList(lists.brands)),
    );
  }
  if (filters.skinTypeIds?.length) {
    pills.push(
      listPill('skinTypeIds', isAr ? 'نوع البشرة' : 'Skin Type', filters.skinTypeIds, nameFromList(lists.skinTypes)),
    );
  }
  if (filters.skinConcernIds?.length) {
    pills.push(
      listPill(
        'skinConcernIds',
        isAr ? 'مشاكل البشرة' : 'Skin Concern',
        filters.skinConcernIds,
        nameFromList(lists.skinConcerns),
      ),
    );
  }
  if (filters.recommended) {
    pills.push({ key: 'recommended', label: isAr ? 'موصى به' : 'Recommended', value: true });
  }
  if (filters.sale) {
    pills.push({ key: 'sale', label: isAr ? 'خصومات فقط' : 'Discount only', value: true });
  }
  if (filters.minPrice || filters.maxPrice) {
    const min = filters.minPrice || 0;
    const max = filters.maxPrice || DEFAULT_PRICE_RANGE[1];
    pills.push({ key: 'price', label: `${min}–${max} ${isAr ? 'ج.م' : 'EGP'}`, value: { min, max } });
  }
  return pills;
}
