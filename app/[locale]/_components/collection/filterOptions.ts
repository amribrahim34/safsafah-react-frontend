import type {
  CollectionFilterOptions,
  CollectionQueryState,
  FilterOptionItem,
} from '@/types/api/collection.types';
import { getFixedT } from '@/lib/i18n-helpers';
import { localizedName } from '@/lib/localized-name';

export interface CheckboxOption {
  id: number;
  label: string;
  /** Child categories are indented under their parent. */
  isChild?: boolean;
}

export interface ActiveFilterPill {
  key: string;
  label: string;
  onRemove: () => void;
}

export function dedupeOptionsById(items: FilterOptionItem[]): FilterOptionItem[] {
  const seen = new Set<number>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

/** Turns plain option items into checkbox rows with a label for the current language. */
export function toCheckboxOptions(items: FilterOptionItem[], isAr: boolean): CheckboxOption[] {
  return items.map((item) => ({ id: item.id, label: localizedName(item, isAr ? 'ar' : 'en') }));
}

/** Parents followed by their children, skipping children that also appear at the top level. */
export function flattenCategoryOptions(categories: FilterOptionItem[], isAr: boolean): CheckboxOption[] {
  const nestedChildIds = new Set<number>();
  for (const cat of categories) {
    for (const child of cat.children ?? []) {
      nestedChildIds.add(child.id);
    }
  }

  const seenIds = new Set<number>();
  const result: CheckboxOption[] = [];
  for (const cat of categories) {
    if (nestedChildIds.has(cat.id) || seenIds.has(cat.id)) continue;
    seenIds.add(cat.id);
    result.push({ id: cat.id, label: localizedName(cat, isAr ? 'ar' : 'en'), isChild: false });
    for (const child of cat.children ?? []) {
      if (seenIds.has(child.id)) continue;
      seenIds.add(child.id);
      result.push({ id: child.id, label: localizedName(child, isAr ? 'ar' : 'en'), isChild: true });
    }
  }
  return result;
}

export function buildQueryUrl(basePath: string, nextState: CollectionQueryState): string {
  const params = new URLSearchParams();
  if (nextState.brandIds.length > 0) params.set('brandIds', nextState.brandIds.join(','));
  if (nextState.categoryIds.length > 0) params.set('categoryIds', nextState.categoryIds.join(','));
  if (nextState.skinTypeIds.length > 0) params.set('skinTypeIds', nextState.skinTypeIds.join(','));
  if (nextState.skinConcernIds.length > 0) {
    params.set('skinConcernIds', nextState.skinConcernIds.join(','));
  }
  if (nextState.minPrice !== undefined) params.set('minPrice', String(nextState.minPrice));
  if (nextState.maxPrice !== undefined) params.set('maxPrice', String(nextState.maxPrice));
  if (nextState.sale) params.set('sale', 'true');

  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function countActiveFilters(mode: 'category' | 'brand', query: CollectionQueryState): number {
  return (
    (mode === 'category' ? query.brandIds.length : query.categoryIds.length) +
    query.skinTypeIds.length +
    query.skinConcernIds.length +
    (query.minPrice !== undefined || query.maxPrice !== undefined ? 1 : 0) +
    (query.sale ? 1 : 0)
  );
}

interface BuildPillsParams {
  mode: 'category' | 'brand';
  query: CollectionQueryState;
  filterOptions: CollectionFilterOptions;
  flatCategories: CheckboxOption[];
  lang: string;
  /** Applies a new filter state, e.g. by navigating to its URL. */
  apply: (next: CollectionQueryState) => void;
}

/** One removable chip for every filter that is currently applied. */
export function buildActivePills({
  mode,
  query,
  filterOptions,
  flatCategories,
  lang,
  apply,
}: BuildPillsParams): ActiveFilterPill[] {
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'catalog');
  const pills: ActiveFilterPill[] = [];

  const addIdPills = (
    prefix: string,
    ids: number[],
    labelOf: (id: number) => string | undefined,
    without: (id: number) => CollectionQueryState,
  ) => {
    for (const id of ids) {
      const label = labelOf(id);
      if (label !== undefined) {
        pills.push({ key: `${prefix}-${id}`, label, onRemove: () => apply(without(id)) });
      }
    }
  };
  const optionLabel = (items: FilterOptionItem[]) => (id: number) => {
    const match = items.find((item) => item.id === id);
    return match ? localizedName(match, isAr ? 'ar' : 'en') : undefined;
  };

  if (mode === 'category') {
    addIdPills('brand', query.brandIds, optionLabel(filterOptions.brands), (id) => ({
      ...query,
      brandIds: query.brandIds.filter((x) => x !== id),
    }));
  } else {
    addIdPills('cat', query.categoryIds, (id) => flatCategories.find((c) => c.id === id)?.label, (id) => ({
      ...query,
      categoryIds: query.categoryIds.filter((x) => x !== id),
    }));
  }
  // Hair types and concerns share the skin params, so their names are looked up in both lists.
  const types = [...filterOptions.skinTypes, ...(filterOptions.hairTypes ?? [])];
  const concerns = [...filterOptions.skinConcerns, ...(filterOptions.hairConcerns ?? [])];
  addIdPills('st', query.skinTypeIds, optionLabel(types), (id) => ({
    ...query,
    skinTypeIds: query.skinTypeIds.filter((x) => x !== id),
  }));
  addIdPills('sc', query.skinConcernIds, optionLabel(concerns), (id) => ({
    ...query,
    skinConcernIds: query.skinConcernIds.filter((x) => x !== id),
  }));

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    pills.push({
      key: 'price',
      label: `${query.minPrice ?? 0}–${query.maxPrice ?? '∞'} ${t('activePills.currencyEgp')}`,
      onRemove: () => apply({ ...query, minPrice: undefined, maxPrice: undefined }),
    });
  }
  if (query.sale) {
    pills.push({
      key: 'sale',
      label: t('activePills.onSale'),
      onRemove: () => apply({ ...query, sale: false }),
    });
  }
  return pills;
}
