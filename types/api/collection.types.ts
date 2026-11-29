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

export interface CategorySeoItem {
  id: number;
  nameAr: string;
  nameEn: string;
  slug: string | null;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  metaTitleAr?: string | null;
  metaTitleEn?: string | null;
  metaDescriptionAr?: string | null;
  metaDescriptionEn?: string | null;
  image?: string | null;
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

export interface BrandSeoItem {
  id: number;
  nameAr: string;
  nameEn: string;
  slug: string | null;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  metaTitleAr?: string | null;
  metaTitleEn?: string | null;
  metaDescriptionAr?: string | null;
  metaDescriptionEn?: string | null;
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
  skinTypes: FilterOptionItem[];
  skinConcerns: FilterOptionItem[];
}

export interface CollectionQueryState {
  brandIds: number[];
  categoryIds: number[];
  skinTypeIds: number[];
  skinConcernIds: number[];
  minPrice?: number;
  maxPrice?: number;
  sale: boolean;
}
