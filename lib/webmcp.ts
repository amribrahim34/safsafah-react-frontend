'use client';

import { productsService, cartService } from '@/lib/api';
import { getLocalizedPath, type Locale } from '@/lib/locale-navigation';
import { localStorageManager } from '@/lib/localStorageManager';
import { store } from '@/store';
import { addToCart, setCart, setLocalCartItems } from '@/store/slices/cartsSlice';
import type { Product, ProductFilters } from '@/types';
import type {
  ModelContext,
  WebMcpToolDescriptor,
  WebMcpToolResult,
} from '@/types/webmcp';

interface WebMcpNavigationBridge {
  navigate: (localizedPath: string) => void;
  getActiveLocale: () => Locale;
}

interface SearchProductsInput extends Record<string, unknown> {
  query?: string;
  categoryIds?: number[];
  brandIds?: number[];
  skinTypeIds?: number[];
  skinConcernIds?: number[];
  productType?: string;
  minPrice?: number;
  maxPrice?: number;
  sale?: boolean;
  page?: number;
  limit?: number;
}

interface ProductDetailsInput extends Record<string, unknown> {
  productIdOrSlug: string;
}

interface AddToCartInput extends Record<string, unknown> {
  productId: number;
  quantity?: number;
}

interface NavigateToPageInput extends Record<string, unknown> {
  path: string;
  locale?: Locale;
}

const formatToolResult = (payload: unknown): WebMcpToolResult => ({
  content: [
    {
      type: 'text',
      text: JSON.stringify(payload, null, 2),
    },
  ],
});

const formatToolError = (error: unknown): WebMcpToolResult => ({
  isError: true,
  content: [
    {
      type: 'text',
      text: JSON.stringify({
        error: error instanceof Error ? error.message : 'Unexpected WebMCP tool error',
      }),
    },
  ],
});

const summarizeProduct = (product: Product, locale: Locale) => {
  const slug =
    locale === 'ar'
      ? (product.slugAr ?? product.slugEn ?? product.id)
      : (product.slugEn ?? product.slugAr ?? product.id);

  return {
    id: product.id,
    nameEn: product.nameEn,
    nameAr: product.nameAr,
    slugEn: product.slugEn,
    slugAr: product.slugAr,
    brand: product.brand
      ? {
          id: product.brand.id,
          nameEn: product.brand.nameEn,
          nameAr: product.brand.nameAr,
        }
      : null,
    price: product.price,
    originalPrice: product.originalPrice,
    discountPercentage: product.discountPercentage,
    finalPrice: product.finalPrice ?? product.price,
    currency: 'EGP',
    onSale: Boolean(product.onSale),
    inStock: product.inStock ?? (product.stock !== undefined ? product.stock > 0 : true),
    stock: product.stock,
    averageRating: product.averageRating,
    ratingCount: product.ratingCount,
    url: `/${locale}/product/${slug}`,
  };
};

const toPositiveIntArray = (value: unknown): number[] | undefined => {
  if (!Array.isArray(value)) return undefined;
  const ids = value
    .map((item) => Number(item))
    .filter((id) => Number.isInteger(id) && id > 0);
  return ids.length > 0 ? ids : undefined;
};

/**
 * Returns deduplicated WebMCP `ModelContext` instances available in the browser.
 * Checks both `navigator.modelContext` (initial Chrome Origin Trial / scanners)
 * and `document.modelContext` (updated W3C WebML specification).
 */
export const getAvailableModelContexts = (): ModelContext[] => {
  const candidates: Array<ModelContext | undefined> = [];

  if (typeof navigator !== 'undefined' && 'modelContext' in navigator) {
    candidates.push(navigator.modelContext);
  }
  if (typeof document !== 'undefined' && 'modelContext' in document) {
    candidates.push(document.modelContext);
  }

  return Array.from(
    new Set(
      candidates.filter(
        (ctx): ctx is ModelContext =>
          Boolean(ctx && typeof ctx.registerTool === 'function'),
      ),
    ),
  );
};

/**
 * Builds the storefront WebMCP tool descriptors wired to Safsafah's API services
 * and Redux store.
 */
export const createStorefrontWebMcpTools = (
  bridge: WebMcpNavigationBridge,
): WebMcpToolDescriptor[] => {
  const searchProductsTool: WebMcpToolDescriptor<SearchProductsInput> = {
    name: 'search_products',
    description:
      'Search Safsafah skincare, haircare and cosmetics products by keyword, category/brand IDs, skin or hair type/concern IDs, product type (skin, hair, body), price range (EGP), or sale status.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search keyword in English or Arabic (e.g. "sunscreen", "cerave", "سيروم").',
        },
        categoryIds: {
          type: 'array',
          items: { type: 'integer' },
          description: 'Optional category IDs from get_catalog_filters.',
        },
        brandIds: {
          type: 'array',
          items: { type: 'integer' },
          description: 'Optional brand IDs from get_catalog_filters.',
        },
        skinTypeIds: {
          type: 'array',
          items: { type: 'integer' },
          description: 'Optional skin type or hair type IDs from get_catalog_filters (both go here).',
        },
        skinConcernIds: {
          type: 'array',
          items: { type: 'integer' },
          description: 'Optional skin concern or hair concern IDs from get_catalog_filters (both go here).',
        },
        productType: {
          type: 'string',
          enum: ['skin', 'hair', 'body'],
          description: 'Optional: only skincare, haircare or body care products.',
        },
        minPrice: {
          type: 'number',
          description: 'Minimum price in EGP.',
          minimum: 0,
        },
        maxPrice: {
          type: 'number',
          description: 'Maximum price in EGP.',
          minimum: 0,
        },
        sale: {
          type: 'boolean',
          description: 'If true, return only discounted/on-sale products.',
        },
        page: {
          type: 'integer',
          description: 'Page number (1-indexed). Defaults to 1.',
          minimum: 1,
        },
        limit: {
          type: 'integer',
          description: 'Maximum results per page (1-24). Defaults to 12.',
          minimum: 1,
          maximum: 24,
        },
      },
    },
    annotations: {
      readOnlyHint: true,
    },
    execute: async (input) => {
      try {
        const filters: ProductFilters = {
          page: typeof input.page === 'number' && input.page >= 1 ? Math.floor(input.page) : 1,
          limit:
            typeof input.limit === 'number' && input.limit >= 1
              ? Math.min(24, Math.floor(input.limit))
              : 12,
        };

        if (typeof input.query === 'string' && input.query.trim()) {
          filters.searchQuery = input.query.trim();
        }
        const categoryIds = toPositiveIntArray(input.categoryIds);
        if (categoryIds) filters.categoryIds = categoryIds;
        const brandIds = toPositiveIntArray(input.brandIds);
        if (brandIds) filters.brandIds = brandIds;
        const skinTypeIds = toPositiveIntArray(input.skinTypeIds);
        if (skinTypeIds) filters.skinTypeIds = skinTypeIds;
        const skinConcernIds = toPositiveIntArray(input.skinConcernIds);
        if (skinConcernIds) filters.skinConcernIds = skinConcernIds;
        if (input.productType === 'skin' || input.productType === 'hair' || input.productType === 'body') {
          filters.productType = input.productType;
        }

        if (typeof input.minPrice === 'number' && Number.isFinite(input.minPrice) && input.minPrice >= 0) {
          filters.minPrice = input.minPrice;
        }
        if (typeof input.maxPrice === 'number' && Number.isFinite(input.maxPrice) && input.maxPrice >= 0) {
          filters.maxPrice = input.maxPrice;
        }
        if (typeof input.sale === 'boolean') {
          filters.sale = input.sale;
        }

        const result = await productsService.getProducts(filters);
        const locale = bridge.getActiveLocale();

        return formatToolResult({
          total: result.total,
          page: result.page,
          limit: result.limit,
          products: (result.products ?? []).map((p) => summarizeProduct(p, locale)),
        });
      } catch (error) {
        return formatToolError(error);
      }
    },
  };

  const getProductDetailsTool: WebMcpToolDescriptor<ProductDetailsInput> = {
    name: 'get_product_details',
    description:
      'Retrieve full details for a Safsafah product by its numeric ID or URL slug, including description, ingredients, product type, skin or hair types and concerns, price, and stock.',
    inputSchema: {
      type: 'object',
      properties: {
        productIdOrSlug: {
          type: 'string',
          description: 'Product ID (e.g. "42") or product slug (e.g. "cerave-hydrating-cleanser").',
        },
      },
      required: ['productIdOrSlug'],
    },
    annotations: {
      readOnlyHint: true,
    },
    execute: async (input) => {
      try {
        const identifier = String(input.productIdOrSlug ?? '').trim();
        if (!identifier) {
          return formatToolError(new Error('productIdOrSlug is required.'));
        }

        const product = await productsService.getProduct(identifier);
        const locale = bridge.getActiveLocale();

        return formatToolResult({
          ...summarizeProduct(product, locale),
          descriptionEn: product.descriptionEn,
          descriptionAr: product.descriptionAr,
          sku: product.sku,
          usage: product.usage,
          ingredients: product.ingredients,
          activeIngredients: product.activeIngredients,
          productType: product.productType ?? 'skin',
          skinTypes: product.skinTypes,
          skinConcerns: product.skinConcerns,
          hairTypes: product.hairTypes ?? [],
          hairConcerns: product.hairConcerns ?? [],
          categories: product.categories ?? (product.category ? [product.category] : []),
        });
      } catch (error) {
        return formatToolError(error);
      }
    },
  };

  const getCatalogFiltersTool: WebMcpToolDescriptor = {
    name: 'get_catalog_filters',
    description:
      'List available Safsafah categories, brands, skin types, skin concerns, hair types, and hair concerns with their IDs for filtering products. Hair type and concern IDs are passed in skinTypeIds / skinConcernIds.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
    annotations: {
      readOnlyHint: true,
    },
    execute: async () => {
      try {
        const [catalogFiltersRes, skinTypesRes, skinConcernsRes, hairTypesRes, hairConcernsRes] =
          await Promise.allSettled([
            productsService.getCatalogFilters(),
            productsService.getSkinTypes('skin'),
            productsService.getSkinConcerns('skin'),
            productsService.getHairTypes(),
            productsService.getHairConcerns(),
          ]);

        return formatToolResult({
          categories:
            catalogFiltersRes.status === 'fulfilled' ? catalogFiltersRes.value.categories : [],
          brands: catalogFiltersRes.status === 'fulfilled' ? catalogFiltersRes.value.brands : [],
          skinTypes: skinTypesRes.status === 'fulfilled' ? skinTypesRes.value : [],
          skinConcerns: skinConcernsRes.status === 'fulfilled' ? skinConcernsRes.value : [],
          hairTypes: hairTypesRes.status === 'fulfilled' ? hairTypesRes.value : [],
          hairConcerns: hairConcernsRes.status === 'fulfilled' ? hairConcernsRes.value : [],
        });
      } catch (error) {
        return formatToolError(error);
      }
    },
  };

  const getCartTool: WebMcpToolDescriptor = {
    name: 'get_cart',
    description:
      'Inspect the current Safsafah shopping cart items, quantities, and totals for either an authenticated user or guest session.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
    annotations: {
      readOnlyHint: true,
    },
    execute: async () => {
      try {
        const state = store.getState();
        if (state.auth.isAuthenticated) {
          let cart = state.cart.cart;
          if (!cart) {
            cart = await cartService.getCart();
            store.dispatch(setCart(cart));
          }
          return formatToolResult({
            mode: 'authenticated',
            currency: 'EGP',
            cart,
          });
        }

        const localItems =
          state.cart.localItems.length > 0
            ? state.cart.localItems
            : localStorageManager.getCartItems();
        const totalItems = localItems.reduce((sum, item) => sum + item.quantity, 0);

        return formatToolResult({
          mode: 'guest',
          currency: 'EGP',
          totalItems,
          items: localItems,
        });
      } catch (error) {
        return formatToolError(error);
      }
    },
  };

  const addToCartTool: WebMcpToolDescriptor<AddToCartInput> = {
    name: 'add_to_cart',
    description:
      'Add a product to the Safsafah shopping cart by productId and quantity. Works for both guest and signed-in shoppers.',
    inputSchema: {
      type: 'object',
      properties: {
        productId: {
          type: 'integer',
          description: 'Numeric ID of the product to add to the cart.',
          minimum: 1,
        },
        quantity: {
          type: 'integer',
          description: 'Quantity to add (defaults to 1).',
          minimum: 1,
          maximum: 20,
        },
      },
      required: ['productId'],
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
    },
    execute: async (input) => {
      try {
        const productId = Number(input.productId);
        if (!Number.isInteger(productId) || productId <= 0) {
          return formatToolError(new Error('productId must be a positive integer.'));
        }

        const quantity =
          typeof input.quantity === 'number' && Number.isFinite(input.quantity) && input.quantity >= 1
            ? Math.min(20, Math.floor(input.quantity))
            : 1;

        const isAuthenticated = store.getState().auth.isAuthenticated;

        if (isAuthenticated) {
          const updatedCart = await store.dispatch(addToCart({ productId, quantity })).unwrap();
          // Null means the session had expired and the item went to the guest cart.
          if (!updatedCart) return formatToolResult({ status: 'added', mode: 'guest', productId, quantity });
          return formatToolResult({
            status: 'added',
            mode: 'authenticated',
            productId,
            quantity,
            totalItems: updatedCart.totalItems,
            totalPrice: updatedCart.totalPrice,
            currency: 'EGP',
          });
        }

        const currentItems = localStorageManager.getCartItems().map((item) => ({ ...item }));
        const existing = currentItems.find((item) => item.productId === productId);
        if (existing) {
          existing.quantity += quantity;
        } else {
          currentItems.push({ productId, quantity });
        }

        localStorageManager.setCartItems(currentItems);
        store.dispatch(setLocalCartItems(currentItems));

        const totalItems = currentItems.reduce((sum, item) => sum + item.quantity, 0);
        return formatToolResult({
          status: 'added',
          mode: 'guest',
          productId,
          quantity,
          totalItems,
          items: currentItems,
        });
      } catch (error) {
        return formatToolError(error);
      }
    },
  };

  const navigateToPageTool: WebMcpToolDescriptor<NavigateToPageInput> = {
    name: 'navigate_to_page',
    description:
      'Navigate the browser to a Safsafah storefront route (such as "/catalog", "/catalog?searchQuery=cleanser", "/product/{slug}", "/brands", "/blog", "/quize", "/cart", or "/checkout").',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Relative storefront path starting with "/".',
        },
        locale: {
          type: 'string',
          enum: ['ar', 'en'],
          description: 'Optional storefront locale ("ar" or "en"). Defaults to the current active locale.',
        },
      },
      required: ['path'],
    },
    annotations: {
      readOnlyHint: true,
    },
    execute: async (input) => {
      try {
        const rawPath = String(input.path ?? '').trim();
        if (!rawPath.startsWith('/') || rawPath.startsWith('//')) {
          return formatToolError(new Error('path must be a relative route starting with "/".'));
        }

        const targetLocale: Locale =
          input.locale === 'ar' || input.locale === 'en'
            ? input.locale
            : bridge.getActiveLocale();

        const localizedPath =
          rawPath === '/' ? `/${targetLocale}` : getLocalizedPath(rawPath, targetLocale);

        bridge.navigate(localizedPath);

        return formatToolResult({
          navigatedTo: localizedPath,
          locale: targetLocale,
        });
      } catch (error) {
        return formatToolError(error);
      }
    },
  };

  return [
    searchProductsTool as WebMcpToolDescriptor,
    getProductDetailsTool as WebMcpToolDescriptor,
    getCatalogFiltersTool as WebMcpToolDescriptor,
    getCartTool as WebMcpToolDescriptor,
    addToCartTool as WebMcpToolDescriptor,
    navigateToPageTool as WebMcpToolDescriptor,
  ];
};

/**
 * Registers the provided WebMCP tools on all detected browser `ModelContext`
 * targets and returns a cleanup function that aborts/unregisters them.
 */
export const registerWebMcpTools = (tools: WebMcpToolDescriptor[]): (() => void) => {
  const contexts = getAvailableModelContexts();
  if (contexts.length === 0) {
    return () => {};
  }

  const controller = new AbortController();

  for (const ctx of contexts) {
    for (const tool of tools) {
      try {
        const maybePromise = ctx.registerTool(tool, { signal: controller.signal });
        if (maybePromise && typeof maybePromise.catch === 'function') {
          maybePromise.catch(() => {
            // Ignore registration failures from unsupported or duplicate contexts.
          });
        }
      } catch {
        // Ignore registration failures when WebMCP API is unavailable or restricted.
      }
    }
  }

  return () => {
    controller.abort();
    for (const ctx of contexts) {
      if (typeof ctx.unregisterTool === 'function') {
        for (const tool of tools) {
          try {
            const maybePromise = ctx.unregisterTool(tool.name);
            if (maybePromise && typeof maybePromise.catch === 'function') {
              maybePromise.catch(() => {});
            }
          } catch {
            // Ignore cleanup errors if already aborted via signal.
          }
        }
      }
    }
  };
};
