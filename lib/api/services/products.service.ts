/**
 * Products Service
 *
 * Handles all product-related API calls including fetching products,
 * product details, reviews, and wishlist management.
 */

import { get, post, del, put } from '../client';
import { encodeSlugSegment } from '@/lib/seo';
import type {
  Product,
  ProductFilters,
  ProductSearchResult,
  ProductReview,
  WishlistItem,
  RecentlyViewedProduct,
  ApiResponse,
  CatalogFiltersResponse,
} from '@/types';
import type { FilterOption } from '@/types/api/catalog-filters.types';
import type { CareTarget } from '@/types/models/beauty-profile';

/**
 * Some endpoints wrap their payload as `{ data: ... }` and some return it bare. Handles both.
 */
function unwrapData<T>(response: unknown): T {
  const wrapped = response as { data?: T };
  return (wrapped.data ?? response) as T;
}

/** A paginated Laravel response, as returned by `/products`. */
interface PaginatedProductsResponse {
  data: Product[];
  meta: { current_page: number; per_page: number; total: number };
}

export const productsService = {
  /**
   * Fetches a list of products with optional filters
   * @param filters - Product filtering and pagination options
   * @returns Paginated product search results
   */
  async getProducts(filters?: ProductFilters): Promise<ProductSearchResult> {
    // Laravel API returns: {data: Product[], links: {}, meta: {current_page, per_page, total}}
    // Using type assertion to match the actual Laravel paginated response structure
    const params: Record<string, unknown> = { ...filters };
    if (typeof params.recommended === 'boolean') {
      params.recommended = params.recommended ? 1 : 0;
    }
    if (typeof params.sale === 'boolean') {
      params.sale = params.sale ? 1 : 0;
    }
    if (typeof params.inStock === 'boolean') {
      params.inStock = params.inStock ? 1 : 0;
    }
    const response = (await get<Product[]>('/products', params)) as unknown as PaginatedProductsResponse;

    return {
      products: response.data,
      total: response.meta.total,
      page: response.meta.current_page,
      limit: response.meta.per_page,
    };
  },

  /**
   * Fetches a single product by ID
   * @param productId - The product ID
   * @returns Product details
   * @note Backend returns Product directly (not wrapped in ApiResponse)
   */
  async getProduct(productId: string | number): Promise<Product> {
    return unwrapData<Product>(await get<Product>(`/products/${productId}`));
  },

  /**
   * Fetches a single product by slug
   * @param slug - The product slug
   * @returns Product details
   */
  async getProductBySlug(slug: string): Promise<Product> {
    return unwrapData<Product>(await get<Product>(`/products/${encodeSlugSegment(slug)}`));
  },

  /**
   * Fetches products by brand
   * @param brandSlug - Brand identifier
   * @param filters - Additional filtering options
   * @returns List of products for the specified brand
   */
  async getProductsByBrand(
    brandSlug: string,
    filters?: ProductFilters
  ): Promise<ProductSearchResult> {
    const response = await get<ProductSearchResult>(`/brands/${brandSlug}/products`, filters as Record<string, unknown>);
    return response.data;
  },

  /**
   * Fetches products by category
   * @param categorySlug - Category identifier
   * @param filters - Additional filtering options
   * @returns List of products in the specified category
   */
  async getProductsByCategory(
    categorySlug: string,
    filters?: ProductFilters
  ): Promise<ProductSearchResult> {
    const response = await get<ProductSearchResult>(
      `/categories/${categorySlug}/products`,
      filters as Record<string, unknown>
    );
    return response.data;
  },

  /**
   * Searches products by query string
   * @param query - Search query
   * @param filters - Additional filtering options
   * @returns Search results
   */
  async searchProducts(query: string, filters?: ProductFilters): Promise<ProductSearchResult> {
    const response = await get<ProductSearchResult>('/products/search', {
      q: query,
      ...filters,
    });
    return response.data;
  },

  /**
   * Fetches product reviews
   * @param productId - The product ID
   * @param page - Page number
   * @param limit - Results per page
   * @returns List of product reviews
   */
  async getProductReviews(
    productId: string | number,
    page = 1,
    limit = 10
  ): Promise<ApiResponse<ProductReview[]>> {
    return await get<ProductReview[]>(`/products/${productId}/reviews`, { page, limit });
  },

  /**
   * Submits a product review
   * @param productId - The product ID
   * @param rating - Rating (1-5)
   * @param comment - Review comment
   * @returns Created review
   */
  async submitReview(
    productId: string | number,
    rating: number,
    comment: string
  ): Promise<ProductReview> {
    const response = await post<ProductReview>('/reviews', {
      product_id: productId,
      rating,
      comment,
    });
    return response as unknown as ProductReview;
  },

  /**
   * Updates an existing review
   * @param reviewId - The review ID
   * @param rating - Updated rating (1-5)
   * @param comment - Updated review comment
   * @returns Updated review
   */
  async updateReview(
    reviewId: string | number,
    rating: number,
    comment: string
  ): Promise<ProductReview> {
    const response = await put<ProductReview>(`/reviews/${reviewId}/update`, {
      rating,
      comment,
    });
    return response as unknown as ProductReview;
  },

  /**
   * Fetches user's wishlist
   * @returns List of wishlist items
   */
  async getWishlist(): Promise<WishlistItem[]> {
    const response = await get<WishlistItem[]>('/wishlist');
    return response.data;
  },

  /**
   * Adds a product to wishlist
   * @param productId - The product ID to add
   * @returns Created wishlist item
   */
  async addToWishlist(productId: string | number): Promise<WishlistItem> {
    const response = await post<WishlistItem>('/wishlist', { productId });
    return response.data;
  },

  /**
   * Removes a product from wishlist
   * @param productId - The product ID to remove
   * @returns Success response
   */
  async removeFromWishlist(productId: string | number): Promise<void> {
    const response = await del<void>(`/wishlist/${productId}`);
    return response.data;
  },

  /**
   * Fetches recently viewed products
   * @param limit - Number of products to return
   * @returns List of recently viewed products
   */
  async getRecentlyViewed(limit = 10): Promise<RecentlyViewedProduct[]> {
    const response = await get<RecentlyViewedProduct[]>('/products/recently-viewed', { limit });
    return response.data;
  },

  /**
   * Records a product view
   * @param productId - The product ID that was viewed
   * @returns Success response
   */
  async recordProductView(productId: string | number): Promise<void> {
    const response = await post<void>('/products/record-view', { productId });
    return response.data;
  },

  /**
   * Fetches featured or new arrival products
   * @param type - Type of products ('featured' | 'new-arrivals' | 'bestsellers')
   * @param limit - Number of products to return
   * @returns List of products
   */
  async getFeaturedProducts(
    type: 'featured' | 'new-arrivals' | 'bestsellers' = 'featured',
    limit = 12
  ): Promise<Product[]> {
    const response = await get<Product[]>(`/products/${type}`, { limit });
    return response.data;
  },

  /**
   * Fetches catalog filter options (categories and brands)
   * @returns Available filter options for the catalog
   * @note Backend returns CatalogFiltersResponse directly (not wrapped in ApiResponse)
   */
  async getCatalogFilters(): Promise<CatalogFiltersResponse> {
    return (await get<CatalogFiltersResponse>('/catalog-filters')) as unknown as CatalogFiltersResponse;
  },

  /**
   * Fetches active ingredients for filter
   * @returns List of active ingredients
   */
  async getActiveIngredients(): Promise<FilterOption[]> {
    return unwrapData<FilterOption[]>(await get<FilterOption[]>('/filters/active-ingredients'));
  },

  /**
   * Fetches brands for filter
   * @returns List of brands
   */
  async getBrands(): Promise<FilterOption[]> {
    return unwrapData<FilterOption[]>(await get<FilterOption[]>('/filters/brands'));
  },

  /**
   * Fetches categories for filter
   * @returns List of categories
   */
  async getCategories(): Promise<FilterOption[]> {
    return unwrapData<FilterOption[]>(await get<FilterOption[]>('/filters/categories'));
  },

  /**
   * Fetches skin concerns for filter
   * @param target - 'skin' for skin concerns only, 'hair' for hair concerns only; both when left out
   * @returns List of skin concerns
   */
  async getSkinConcerns(target?: CareTarget): Promise<FilterOption[]> {
    return unwrapData<FilterOption[]>(
      await get<FilterOption[]>('/filters/skin-concerns', target ? { target } : undefined),
    );
  },

  /**
   * Fetches skin types for filter
   * @param target - 'skin' for skin types only, 'hair' for hair types only; both when left out
   * @returns List of skin types
   */
  async getSkinTypes(target?: CareTarget): Promise<FilterOption[]> {
    return unwrapData<FilterOption[]>(
      await get<FilterOption[]>('/filters/skin-types', target ? { target } : undefined),
    );
  },

  /**
   * Fetches hair types for filter. Same shape as skin types; their ids are filtered through
   * `skinTypeIds`. Empty until the backend's hair split has run.
   * @returns List of hair types
   */
  async getHairTypes(): Promise<FilterOption[]> {
    return unwrapData<FilterOption[]>(await get<FilterOption[]>('/filters/hair-types'));
  },

  /**
   * Fetches hair concerns for filter. Same shape as skin concerns; their ids are filtered
   * through `skinConcernIds`. Empty until the backend's hair split has run.
   * @returns List of hair concerns
   */
  async getHairConcerns(): Promise<FilterOption[]> {
    return unwrapData<FilterOption[]>(await get<FilterOption[]>('/filters/hair-concerns'));
  },
};
