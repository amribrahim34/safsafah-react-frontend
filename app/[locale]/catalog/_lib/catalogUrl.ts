import type { ProductFilters, ProductType } from '@/types';

export type BaseFilters = Omit<ProductFilters, 'page' | 'limit'>;

/** The productType values the API accepts. Anything else in the URL is ignored. */
export const CATALOG_PRODUCT_TYPES: readonly ProductType[] = ['skin', 'hair', 'body'];

/** "hair" -> "hair"; "", "shoes" or null -> "" (no product type filter). */
export function parseProductType(raw: string | null | undefined): ProductType | '' {
  return CATALOG_PRODUCT_TYPES.includes(raw as ProductType) ? (raw as ProductType) : '';
}

/** The price slider's full range. It is "no price filter" when nothing is narrowed. */
export const DEFAULT_PRICE_RANGE: [number, number] = [0, 5000];

/** What the catalog URL says, both as the API filters and as the values shown in the filter UI. */
export interface CatalogUrlState {
  baseFilters: BaseFilters;
  searchQuery: string;
  brandIds: number[];
  categoryIds: number[];
  /** Skin and hair type ids alike: they share one table and one URL param. */
  skinTypeIds: number[];
  /** Skin and hair concern ids alike. */
  skinConcernIds: number[];
  /** "" when the catalog is not narrowed to skin, hair or body products. */
  productType: ProductType | '';
  sortValue: string;
  recommended: boolean;
  onSale: boolean;
  inStockOnly: boolean;
  priceRange: [number, number];
}

/** "1,2,x,-3" -> [1, 2]. Only positive whole numbers survive. */
function parseIds(raw: string | null): number[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((id) => Number(id.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
}

/** Reads every filter out of the catalog query string. Page and limit are ignored on purpose. */
export function parseCatalogUrl(params: URLSearchParams): CatalogUrlState {
  const searchQuery = params.get('searchQuery');
  const minPrice = params.get('minPrice');
  const maxPrice = params.get('maxPrice');
  const sortBy = params.get('sortBy');
  const sortOrder = params.get('sortOrder');
  const recommended = params.get('recommended') === 'true';
  const onSale = params.get('sale') === 'true';
  const inStockOnly = params.get('inStock') === 'true';

  const brandIds = parseIds(params.get('brandIds'));
  const categoryIds = parseIds(params.get('categoryIds') || params.get('categoryId'));
  const skinTypeIds = parseIds(params.get('skinTypeIds'));
  const skinConcernIds = parseIds(params.get('skinConcernIds'));
  const productType = parseProductType(params.get('productType'));

  return {
    baseFilters: {
      categoryIds: categoryIds.length > 0 ? categoryIds : undefined,
      brandIds: brandIds.length > 0 ? brandIds : undefined,
      skinTypeIds: skinTypeIds.length > 0 ? skinTypeIds : undefined,
      skinConcernIds: skinConcernIds.length > 0 ? skinConcernIds : undefined,
      productType: productType || undefined,
      searchQuery: searchQuery || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      sortBy: sortBy || undefined,
      sortOrder: sortOrder as 'asc' | 'desc' | undefined,
      recommended: recommended ? true : undefined,
      sale: onSale ? true : undefined,
      inStock: inStockOnly ? true : undefined,
    },
    searchQuery: searchQuery ?? '',
    brandIds,
    categoryIds,
    skinTypeIds,
    skinConcernIds,
    productType,
    sortValue: sortBy || 'relevance',
    recommended,
    onSale,
    inStockOnly,
    priceRange:
      minPrice || maxPrice
        ? [minPrice ? Number(minPrice) : 0, maxPrice ? Number(maxPrice) : 0]
        : DEFAULT_PRICE_RANGE,
  };
}

/** Draft values from the filter panel, before they are applied to the URL. */
export interface CatalogDraftFilters {
  searchQuery: string;
  brandIds: number[];
  categoryIds: number[];
  skinTypeIds: number[];
  skinConcernIds: number[];
  /** Optional, so a draft from before product types still builds the same query. */
  productType?: ProductType | '';
  priceRange: [number, number];
  recommended: boolean;
  onSale: boolean;
  inStockOnly?: boolean;
}

/** The query string that applies the filter panel's values. */
export function buildCatalogQuery(draft: CatalogDraftFilters): string {
  const [min, max] = draft.priceRange;
  const validMin = !isNaN(min) && min >= 0 ? min : DEFAULT_PRICE_RANGE[0];
  const validMax = !isNaN(max) && max >= 0 ? max : DEFAULT_PRICE_RANGE[1];
  const hasPriceChanged = validMin !== DEFAULT_PRICE_RANGE[0] || validMax !== DEFAULT_PRICE_RANGE[1];

  const filters: BaseFilters = {
    searchQuery: draft.searchQuery.trim() || undefined,
    brandIds: draft.brandIds.length > 0 ? draft.brandIds : undefined,
    categoryIds: draft.categoryIds.length > 0 ? draft.categoryIds : undefined,
    skinTypeIds: draft.skinTypeIds.length > 0 ? draft.skinTypeIds : undefined,
    skinConcernIds: draft.skinConcernIds.length > 0 ? draft.skinConcernIds : undefined,
    productType: parseProductType(draft.productType) || undefined,
    minPrice: hasPriceChanged ? validMin : undefined,
    maxPrice: hasPriceChanged ? validMax : undefined,
    recommended: draft.recommended || undefined,
    sale: draft.onSale || undefined,
    inStock: draft.inStockOnly || undefined,
  };

  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    params.set(key, Array.isArray(value) ? value.join(',') : String(value));
  });
  return params.toString();
}
