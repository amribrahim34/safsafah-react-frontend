/**
 * Products Slice
 *
 * Redux Toolkit slice for products state management.
 * Handles fetching, filtering, and pagination of products.
 */

import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { productsService } from '@/lib/api';
import type { Product, ProductFilters, ProductSearchResult, CatalogFiltersResponse } from '@/types';
import type { CatalogFilterLists, FilterOption } from '@/types/api/catalog-filters.types';

/**
 * Products state interface
 */
export interface ProductsState {
  products: Product[];
  currentProduct: Product | null;
  total: number;
  page: number;
  limit: number;
  catalogFilters: CatalogFilterLists;
  // Individual filter lists
  categories: FilterOption[];
  brands: FilterOption[];
  skinTypes: FilterOption[];
  skinConcerns: FilterOption[];
  hairTypes: FilterOption[];
  hairConcerns: FilterOption[];
  activeIngredients: FilterOption[];
  filters: ProductFilters;
  isLoading: boolean;
  isLoadingProduct: boolean;
  isLoadingCatalogFilters: boolean;
  isLoadingFilters: boolean;
  error: string | null;
}

/**
 * Initial products state
 */
const initialState: ProductsState = {
  products: [],
  currentProduct: null,
  total: 0,
  page: 1,
  limit: 12,
  catalogFilters: {
    categories: [],
    brands: [],
    skinTypes: [],
    skinConcerns: [],
    hairTypes: [],
    hairConcerns: [],
  },
  categories: [],
  brands: [],
  skinTypes: [],
  skinConcerns: [],
  hairTypes: [],
  hairConcerns: [],
  activeIngredients: [],
  filters: {
    page: 1,
    limit: 12,
  },
  isLoading: false,
  isLoadingProduct: false,
  isLoadingCatalogFilters: false,
  isLoadingFilters: false,
  error: null,
};

/**
 * Async thunk for fetching products
 */
export const fetchProducts = createAsyncThunk<
  ProductSearchResult,
  ProductFilters | undefined,
  { rejectValue: string }
>('products/fetchProducts', async (filters, { rejectWithValue }) => {
  try {
    const response = await productsService.getProducts(filters);
    return response;
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch products');
  }
});

/**
 * Async thunk for fetching a single product by ID (triggers loading state)
 */
export const fetchProductById = createAsyncThunk<
  Product,
  string | number,
  { rejectValue: string }
>('products/fetchProductById', async (productId, { rejectWithValue }) => {
  try {
    const response = await productsService.getProduct(productId);
    return response;
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch product');
  }
});

/**
 * Async thunk for fetching a single product by slug (triggers loading state)
 */
export const fetchProductBySlug = createAsyncThunk<
  Product,
  string,
  { rejectValue: string }
>('products/fetchProductBySlug', async (slug, { rejectWithValue }) => {
  try {
    const response = await productsService.getProductBySlug(slug);
    return response;
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch product');
  }
});

/**
 * Async thunk for silently refreshing a product in the background.
 * Updates currentProduct WITHOUT setting isLoadingProduct, so the page
 * never flashes back to the loading skeleton (used after wishlist toggle).
 */
export const silentFetchProductById = createAsyncThunk<
  Product,
  string | number,
  { rejectValue: string }
>('products/silentFetchProductById', async (productId, { rejectWithValue }) => {
  try {
    const response = await productsService.getProduct(productId);
    return response;
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to refresh product');
  }
});

/**
 * Async thunk for fetching catalog filter options
 */
export const fetchCatalogFilters = createAsyncThunk<
  CatalogFiltersResponse,
  void,
  { rejectValue: string }
>('products/fetchCatalogFilters', async (_, { rejectWithValue }) => {
  try {
    const response = await productsService.getCatalogFilters();
    return response;
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch catalog filters');
  }
});

function dedupeFilterOptions(options: FilterOption[]): FilterOption[] {
  const seen = new Set<number>();
  return options.filter((option) => {
    if (seen.has(option.id)) return false;
    seen.add(option.id);
    return true;
  });
}

/**
 * Async thunk for fetching all filter options
 */
export const fetchAllFilters = createAsyncThunk<
  {
    activeIngredients: FilterOption[];
    brands: FilterOption[];
    categories: FilterOption[];
    skinConcerns: FilterOption[];
    skinTypes: FilterOption[];
    hairConcerns: FilterOption[];
    hairTypes: FilterOption[];
  },
  void,
  { rejectValue: string }
>('products/fetchAllFilters', async (_, { rejectWithValue }) => {
  try {
    // Each filter list degrades to [] on failure so one broken endpoint (e.g. brands or hair
    // tables not yet migrated) never wipes out the rest of the catalog filters.
    const optional = (request: Promise<FilterOption[]>) =>
      request.then(dedupeFilterOptions).catch((): FilterOption[] => []);
    const [activeIngredients, brands, categories, skinConcerns, skinTypes, hairConcerns, hairTypes] =
      await Promise.all([
        optional(productsService.getActiveIngredients()),
        optional(productsService.getBrands()),
        optional(productsService.getCategories()),
        optional(productsService.getSkinConcerns('skin')),
        optional(productsService.getSkinTypes('skin')),
        optional(productsService.getHairConcerns()),
        optional(productsService.getHairTypes()),
      ]);

    return {
      activeIngredients,
      brands,
      categories,
      skinConcerns,
      skinTypes,
      hairConcerns,
      hairTypes,
    };
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch filters');
  }
});


/**
 * Products slice
 */
const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    /**
     * Clear any errors
     */
    clearError: (state) => {
      state.error = null;
    },

    /**
     * Set filters
     */
    setFilters: (state, action: PayloadAction<ProductFilters>) => {
      state.filters = { ...state.filters, ...action.payload };
    },

    /**
     * Reset filters to initial state
     */
    resetFilters: (state) => {
      state.filters = { page: 1, limit: 10 };
    },

    /**
     * Clear products list
     */
    clearProducts: (state) => {
      state.products = [];
      state.total = 0;
      state.page = 1;
    },

    /**
     * Optimistically patch isInWishlist on currentProduct.
     * Called before the API request so the UI updates instantly.
     * Roll back by dispatching the previous value if the request fails.
     */
    setCurrentProductWishlistStatus: (state, action: PayloadAction<boolean>) => {
      if (state.currentProduct) {
        state.currentProduct.isInWishlist = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch products
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.products = action.payload.products;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
        state.error = null;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'Failed to fetch products';
      });

    // Fetch single product (with loading state)
    builder
      .addCase(fetchProductById.pending, (state) => {
        state.isLoadingProduct = true;
        state.error = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.isLoadingProduct = false;
        state.currentProduct = action.payload;
        state.error = null;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.isLoadingProduct = false;
        state.error = action.payload || 'Failed to fetch product';
      });

    // Fetch single product by slug (with loading state)
    builder
      .addCase(fetchProductBySlug.pending, (state) => {
        state.isLoadingProduct = true;
        state.error = null;
      })
      .addCase(fetchProductBySlug.fulfilled, (state, action) => {
        state.isLoadingProduct = false;
        state.currentProduct = action.payload;
        state.error = null;
      })
      .addCase(fetchProductBySlug.rejected, (state, action) => {
        state.isLoadingProduct = false;
        state.error = action.payload || 'Failed to fetch product';
      });

    // Silent background refresh — never touches isLoadingProduct
    builder
      .addCase(silentFetchProductById.fulfilled, (state, action) => {
        state.currentProduct = action.payload;
      });

    // Fetch catalog filters
    builder
      .addCase(fetchCatalogFilters.pending, (state) => {
        state.isLoadingCatalogFilters = true;
      })
      .addCase(fetchCatalogFilters.fulfilled, (state, action) => {
        state.isLoadingCatalogFilters = false;
        state.catalogFilters = {
          categories: action.payload.categories || [],
          brands: action.payload.brands || [],
          skinTypes: [],
          skinConcerns: [],
          hairTypes: [],
          hairConcerns: [],
        };
      })
      .addCase(fetchCatalogFilters.rejected, (state) => {
        state.isLoadingCatalogFilters = false;
      });

    // Fetch all filters
    builder
      .addCase(fetchAllFilters.pending, (state) => {
        state.isLoadingFilters = true;
      })
      .addCase(fetchAllFilters.fulfilled, (state, action) => {
        state.isLoadingFilters = false;
        state.activeIngredients = action.payload.activeIngredients || [];
        state.brands = action.payload.brands || [];
        state.categories = action.payload.categories || [];
        state.skinConcerns = action.payload.skinConcerns || [];
        state.skinTypes = action.payload.skinTypes || [];
        state.hairConcerns = action.payload.hairConcerns || [];
        state.hairTypes = action.payload.hairTypes || [];
        state.catalogFilters = {
          categories: action.payload.categories || [],
          brands: action.payload.brands || [],
          skinTypes: action.payload.skinTypes || [],
          skinConcerns: action.payload.skinConcerns || [],
          hairTypes: action.payload.hairTypes || [],
          hairConcerns: action.payload.hairConcerns || [],
        };
      })
      .addCase(fetchAllFilters.rejected, (state) => {
        state.isLoadingFilters = false;
      });
  },
});

/**
 * Export actions
 */
export const { clearError, setFilters, resetFilters, clearProducts, setCurrentProductWishlistStatus } = productsSlice.actions;

/**
 * Export reducer
 */
export default productsSlice.reducer;
