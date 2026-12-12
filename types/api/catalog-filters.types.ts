/**
 * Catalog Filters API Types
 *
 * Type definitions for the catalog filters endpoint response.
 * Used for fetching available filter options (categories and brands).
 */

/**
 * Brand filter option
 */
export interface CatalogFilterBrand {
  id: number;
  nameAr: string;
  nameEn: string;
}

/**
 * Category filter option with hierarchical structure
 */
export interface CatalogFilterCategory {
  id: number;
  nameAr: string;
  nameEn: string;
  children: CatalogFilterCategory[];
}

/**
 * Catalog filters API response
 */
export interface CatalogFiltersResponse {
  categories: CatalogFilterCategory[];
  brands: CatalogFilterBrand[];
}

/**
 * A selectable option in any filter list (brand, category, skin type, skin concern, ingredient).
 * Some endpoints also send snake_case names, so both spellings are optional.
 */
export interface FilterOption {
  id: number;
  nameAr: string;
  nameEn: string;
  name_ar?: string;
  name_en?: string;
  slugAr?: string | null;
  slugEn?: string | null;
  /** "skin" or "hair" on skin type / concern options. */
  target?: 'skin' | 'hair';
  children?: FilterOption[];
}

/**
 * Every filter list the catalog offers, as held in the store. Skin and hair lists come from the
 * same tables: hair type and concern ids are filtered through skinTypeIds / skinConcernIds too.
 */
export interface CatalogFilterLists {
  categories: FilterOption[];
  brands: FilterOption[];
  /** Skin-target types only. */
  skinTypes: FilterOption[];
  /** Skin-target concerns only. */
  skinConcerns: FilterOption[];
  /** Empty until the backend's hair split has run. */
  hairTypes: FilterOption[];
  hairConcerns: FilterOption[];
}

/** A removable chip describing one active catalog filter. */
export interface FilterPill {
  key: string;
  label: string;
  value: unknown;
}
