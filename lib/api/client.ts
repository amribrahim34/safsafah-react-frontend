/**
 * API Client
 *
 * Axios instance with interceptors for authentication, error handling,
 * and response transformation.
 */

import { logger } from '@/lib/logger';
import axios, { AxiosHeaders, AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { env } from '@/config';
import type { ApiResponse, ApiError } from '@/types';
import { shouldPromptSignInOn401, shouldRedirectToLoginOn401 } from '@/lib/auth-redirect';
import { retryDelayMs } from './retry';


/**
 * Custom error class for API errors
 */
export class ApiException extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiException';
  }
}

/**
 * Token management utilities
 */
export const tokenManager = {
  /**
   * Gets the authentication token from localStorage
   */
  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('auth_token');
  },

  /**
   * Sets the authentication token in localStorage
   */
  setToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('auth_token', token);
  },

  /**
   * Removes the authentication token from localStorage
   */
  removeToken(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('auth_token');
  },

  /**
   * Gets the refresh token from localStorage
   */
  getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('refresh_token');
  },

  /**
   * Sets the refresh token in localStorage
   */
  setRefreshToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('refresh_token', token);
  },

  /**
   * Removes the refresh token from localStorage
   */
  removeRefreshToken(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('refresh_token');
  },

  /**
   * Clears all authentication tokens
   */
  clearTokens(): void {
    this.removeToken();
    this.removeRefreshToken();
  },
};

/**
 * Creates and configures the axios instance
 */
function createApiClient(): AxiosInstance {
  const client = axios.create({
    baseURL: env.NEXT_PUBLIC_API_BASE_URL,
    timeout: env.NEXT_PUBLIC_API_TIMEOUT,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Accept-Language': 'ar',
    },
  });

  /**
   * Request interceptor
   * Adds authentication token to requests if available
   */
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = tokenManager.getToken();

      // Ensure headers object exists
      if (!config.headers) {
        config.headers = new AxiosHeaders();
      }

      // Always set Content-Type and Accept for requests
      if (!config.headers['Content-Type']) {
        config.headers['Content-Type'] = 'application/json';
      }
      if (!config.headers['Accept']) {
        config.headers['Accept'] = 'application/json';
      }

      // Set Accept-Language from the locale in the URL path (e.g., /ar/... or /en/...)
      if (typeof window !== 'undefined') {
        const locale = window.location.pathname.split('/')[1] || 'ar';
        config.headers['Accept-Language'] = locale;
      }

      // Add authentication token if available
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Log request in development mode
      if (env.NEXT_PUBLIC_APP_ENV === 'development') {
        logger.debug('[API Request]', {
          method: config.method?.toUpperCase(),
          url: config.url,
          params: config.params,
          data: config.data,
          headers: config.headers,
        });
      }

      return config;
    },
    (error: AxiosError) => {
      logger.error('[API Request Error]', error);
      return Promise.reject(error);
    }
  );

  /**
   * Response interceptor
   * Handles successful responses and errors
   */
  client.interceptors.response.use(
    (response) => {
      // Log response in development mode
      if (env.NEXT_PUBLIC_APP_ENV === 'development') {
        logger.debug('[API Response]', {
          status: response.status,
          url: response.config.url,
          data: response.data,
        });
      }

      return response;
    },
    async (error: AxiosError<ApiError>) => {
      // Reads that failed on the network or a gateway are sent again before anyone hears of it.
      const config = error.config as (InternalAxiosRequestConfig & { retryCount?: number }) | undefined;
      if (config) {
        const attempt = config.retryCount ?? 0;
        const delay = retryDelayMs({
          method: config.method,
          status: error.response?.status,
          code: error.code,
          attempt,
        });
        if (delay !== null) {
          await new Promise((resolve) => setTimeout(resolve, delay));
          config.retryCount = attempt + 1;
          return client(config);
        }
      }

      // Log error in development mode
      if (env.NEXT_PUBLIC_APP_ENV === 'development') {
        logger.error('[API Error]', {
          status: error.response?.status,
          url: error.config?.url,
          message: error.response?.data?.message || error.message,
          errors: error.response?.data?.errors,
        });
      }

      // Handle authentication errors
      if (error.response?.status === 401) {
        const hadToken = Boolean(error.config?.headers?.Authorization);

        // A guest (no token sent) getting 401 on a cart call only means "not signed in".
        // Leave the page where it is so it can explain, instead of bouncing to /login.
        if (shouldRedirectToLoginOn401({ hadToken, url: error.config?.url })) {
          // Clear tokens on authentication failure
          tokenManager.clearTokens();

          // Clear Redux auth state if store is available
          const store = getStoreInstance();
          if (store) {
            // Dynamically import to avoid circular dependency
            import('@/store/slices/authSlice').then((module) => {
              store.dispatch(module.clearAuthState());
            });
          }

          // Ask them to sign in again on the same page (the sign-in window), instead of
          // sending the browser to a login page and losing their place.
          const prompt = shouldPromptSignInOn401({ url: error.config?.url, method: error.config?.method });
          if (prompt && typeof window !== 'undefined' && store) {
            import('@/store/slices/authModalSlice').then((module) => {
              store.dispatch(module.openAuthModal({ view: 'login' }));
            });
          }
        }
      }

      // Handle network errors
      if (!error.response) {
        throw new ApiException(
          'Network error. Please check your internet connection.',
          0
        );
      }

      // Transform error response
      const apiError = error.response.data;
      throw new ApiException(
        apiError?.message || 'An unexpected error occurred',
        error.response.status,
        apiError?.errors
      );
    }
  );

  return client;
}

/**
 * The configured API client instance
 */
export const apiClient = createApiClient();

/**
 * Setup function to inject store into API client for auth state management
 * This allows the API client to dispatch Redux actions on 401 errors
 */
/** The only part of the Redux store the client needs. Avoids importing the store (circular). */
interface DispatchingStore {
  dispatch: (action: { type: string }) => unknown;
}

let storeInstance: DispatchingStore | null = null;

export const setupApiInterceptors = (store: DispatchingStore) => {
  storeInstance = store;
};

export const getStoreInstance = () => storeInstance;

/**
 * Type-safe wrapper for GET requests
 */
export async function get<T>(
  url: string,
  params?: Record<string, unknown>
): Promise<ApiResponse<T>> {
  const response = await apiClient.get<ApiResponse<T>>(url, { params });
  return response.data;
}

/**
 * Type-safe wrapper for POST requests
 */
export async function post<T, D = unknown>(
  url: string,
  data?: D
): Promise<ApiResponse<T>> {
  const response = await apiClient.post<ApiResponse<T>>(url, data);
  return response.data;
}

/**
 * Type-safe wrapper for PUT requests
 */
export async function put<T, D = unknown>(
  url: string,
  data?: D
): Promise<ApiResponse<T>> {
  const response = await apiClient.put<ApiResponse<T>>(url, data);
  return response.data;
}

/**
 * Type-safe wrapper for PATCH requests
 */
export async function patch<T, D = unknown>(
  url: string,
  data?: D
): Promise<ApiResponse<T>> {
  const response = await apiClient.patch<ApiResponse<T>>(url, data);
  return response.data;
}

/**
 * Type-safe wrapper for DELETE requests
 */
export async function del<T>(url: string): Promise<ApiResponse<T>> {
  const response = await apiClient.delete<ApiResponse<T>>(url);
  return response.data;
}
