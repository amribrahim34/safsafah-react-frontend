import type { Product } from '../models/product';

export interface SeoFaqEntry {
  questionAr?: string | null;
  questionEn?: string | null;
  answerAr?: string | null;
  answerEn?: string | null;
  question?: string | null;
  answer?: string | null;
  q?: string | null;
  a?: string | null;
}

export interface NormalizedFaqEntry {
  question: string;
  answer: string;
}

export interface CollectionSeoFields {
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  description_ar?: string | null;
  description_en?: string | null;
  metaTitleAr?: string | null;
  metaTitleEn?: string | null;
  meta_title_ar?: string | null;
  meta_title_en?: string | null;
  metaDescriptionAr?: string | null;
  metaDescriptionEn?: string | null;
  meta_description_ar?: string | null;
  meta_description_en?: string | null;
}

export interface CategorySeoItem extends CollectionSeoFields {
  id: number;
  nameAr: string;
  nameEn: string;
  slug: string | null;
  image?: string | null;
  parentId?: number | null;
  parent_id?: number | null;
  productsCount?: number;
  is_indexable?: boolean | null;
  isIndexable?: boolean | null;
  faq?: SeoFaqEntry[] | null;
  faqAr?: SeoFaqEntry[] | null;
  faqEn?: SeoFaqEntry[] | null;
  updatedAt?: string | null;
  updated_at?: string | null;
  children?: CategorySeoItem[];
}

export interface BrandSeoItem extends CollectionSeoFields {
  id: number;
  nameAr: string;
  nameEn: string;
  slug: string | null;
  logo?: string | null;
  productsCount?: number;
  is_indexable?: boolean | null;
  isIndexable?: boolean | null;
  faq?: SeoFaqEntry[] | null;
  faqAr?: SeoFaqEntry[] | null;
  faqEn?: SeoFaqEntry[] | null;
  updatedAt?: string | null;
  updated_at?: string | null;
}

export interface LaravelPaginatedProducts {
  data: Product[];
  meta?: {
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
  };
  links?: {
    first?: string | null;
    last?: string | null;
    prev?: string | null;
    next?: string | null;
  };
}

export interface CategoryDetailApiData {
  category: CategorySeoItem;
  children: CategorySeoItem[];
  siblings: CategorySeoItem[];
  products: LaravelPaginatedProducts;
  total: number;
}

export interface BrandDetailApiData {
  brand: BrandSeoItem;
  products: LaravelPaginatedProducts;
  total: number;
}

export interface FilterOptionItem {
  id: number;
  nameAr: string;
  nameEn: string;
  slug?: string | null;
  productsCount?: number;
  children?: FilterOptionItem[];
}

export interface CollectionFilterOptions {
  brands: FilterOptionItem[];
  categories: FilterOptionItem[];
  /** Skin-target types only. */
  skinTypes: FilterOptionItem[];
  /** Skin-target concerns only. */
  skinConcerns: FilterOptionItem[];
  /** Filtered through skinTypeIds (same table as skin types). Empty until the hair split has run. */
  hairTypes: FilterOptionItem[];
  /** Filtered through skinConcernIds (same table as skin concerns). Empty until the hair split has run. */
  hairConcerns: FilterOptionItem[];
}

export interface CollectionQueryState {
  brandIds: number[];
  categoryIds: number[];
  /** Skin and hair type ids alike. */
  skinTypeIds: number[];
  /** Skin and hair concern ids alike. */
  skinConcernIds: number[];
  minPrice?: number;
  maxPrice?: number;
  sale: boolean;
}
