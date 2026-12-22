// Product related types based on actual API response
import { LocalizedText } from './common';

export interface ProductBrand {
  id: number;
  nameAr: string;
  nameEn: string;
  slug?: string | null;
  logo: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductCategory {
  id: number;
  nameAr: string;
  nameEn: string;
  slug?: string | null;
  image: string | null;
  parentId?: number | null;
  parent_id?: number | null;
  parent?: ProductCategory | null;
  ancestors?: ProductCategory[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductMedia {
  type: 'image' | 'video';
  url: string;
  thumbnail?: string | null;
  alt?: string | null;
}

/** What a product is for. Hair products use hair types and concerns; skin and body use skin ones. */
export type ProductType = 'skin' | 'hair' | 'body';

/** A skin or hair type as attached to a product. */
export interface ProductCareType {
  id: number;
  nameAr: string;
  nameEn: string;
  target?: 'skin' | 'hair';
}

/** A skin or hair concern as attached to a product. Indexable concerns have a landing page. */
export interface ProductCareConcern {
  id: number;
  nameAr: string;
  nameEn: string;
  target?: 'skin' | 'hair';
  slugAr?: string | null;
  slugEn?: string | null;
  slug_ar?: string | null;
  slug_en?: string | null;
  isIndexable?: boolean | null;
  is_indexable?: boolean | null;
}

export interface ProductFaq {
  question: string;
  answer: string;
}

export interface Product {
  id: number;
  slugAr?: string;
  slugEn?: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
  /** Sent for a single product only, not in listings. */
  faqsAr?: ProductFaq[] | null;
  faqsEn?: ProductFaq[] | null;
  /** The Arabic <title> built from the short names; null until both are saved. */
  seoTitleAr?: string | null;
  seoNameEn?: string | null;
  metaDescriptionAr?: string | null;
  category?: ProductCategory;
  categories?: ProductCategory[];
  brand: ProductBrand;
  price: number;
  originalPrice?: number;
  discount?: number;
  discountPercentage?: number;
  finalPrice?: number;
  image: string;
  sku: string;
  gtin?: string | null;
  gtin8?: string | null;
  gtin12?: string | null;
  gtin13?: string | null;
  gtin14?: string | null;
  barcode?: string | null;
  canAddRating?: boolean;
  averageRating?: number;
  ratingCount?: number;
  reviews?: ProductReview[];
  tags?: string[];
  images?: string[];
  media?: ProductMedia[];
  video_url?: string | null;
  activeIngredients?: {
    id: number;
    nameAr: string;
    nameEn: string;
    slugAr?: string | null;
    slugEn?: string | null;
    slug_ar?: string | null;
    slug_en?: string | null;
    isIndexable?: boolean | null;
    is_indexable?: boolean | null;
  }[];
  /** "skin" | "hair" | "body". Missing on APIs from before the hair split: read as skin. */
  productType?: ProductType;
  /** Skin-target types only. Hair products carry theirs in `hairTypes`. */
  skinTypes?: ProductCareType[];
  /** Skin-target concerns only. Hair products carry theirs in `hairConcerns`. */
  skinConcerns?: Array<ProductCareConcern | string>;
  hairTypes?: ProductCareType[];
  hairConcerns?: ProductCareConcern[];
  onSale?: boolean;
  inStock?: boolean;
  stock?: number;
  isInWishlist?: boolean;
  usage?: LocalizedText;
  ingredients?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  value: string;
  price: number;
  stock: number;
  sku: string;
  image?: string;
}

export interface ProductImage {
  src: string;
  alt: string;
  isPrimary?: boolean;
  order?: number;
}

export interface ProductReview {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  verified?: boolean;
  images?: string[];
}

export interface ProductFilters {
  page?: number;
  limit?: number;
  categoryIds?: number[];
  brandIds?: number[];
  skinTypeIds?: number[];
  skinConcernIds?: number[];
  searchQuery?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  recommended?: boolean;
  sale?: boolean;
  /** Leaves sold-out products out. */
  inStock?: boolean;
  /** Hair type and concern ids still go in skinTypeIds / skinConcernIds (they share tables). */
  productType?: ProductType;
}

export interface ProductSearchResult {
  products: Product[];
  total: number;
  page: number;
  limit: number;
}

export interface RecentlyViewedProduct {
  id: string;
  userId: string;
  productId: string;
  viewedAt: string;
  product: Product;
}

export interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  addedAt: string;
  product: Product;
}
