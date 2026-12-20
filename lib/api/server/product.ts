import { cache } from 'react';
import { env } from '@/config';
import { ApiException } from '@/lib/api/client';
import { encodeSlugSegment } from '@/lib/seo';
import type { Product } from '@/types/models/product';

/**
 * Product pages used to call the Laravel API through axios, which Next cannot cache,
 * so every visit waited for the backend before any HTML (and the hero image) could
 * start loading. That server wait was most of the mobile LCP on product pages.
 * These fetches go through Next's data cache for a short window instead, so price and
 * stock stay close to live while most visits are answered without a backend round trip.
 */
const PRODUCT_REVALIDATE_SECONDS = 60;
const REVIEWS_REVALIDATE_SECONDS = 300;

async function fetchProductApi(path: string, revalidate: number, tags: string[]): Promise<unknown> {
  const res = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}${path}`, {
    headers: { Accept: 'application/json', 'Accept-Language': 'ar' },
    next: { revalidate, tags },
    signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT),
  });

  if (!res.ok) {
    // Same error shape the axios client throws, so callers' 404/422 handling is unchanged.
    throw new ApiException(`Request failed with status ${res.status}`, res.status);
  }
  return res.json();
}

/** One product by slug, cached briefly and deduplicated within a request. */
export const getProductBySlugServer = cache(async (slug: string): Promise<Product> => {
  const json = (await fetchProductApi(
    `/products/${encodeSlugSegment(slug)}`,
    PRODUCT_REVALIDATE_SECONDS,
    ['products'],
  )) as { data?: Product } | Product;
  return ((json as { data?: Product }).data ?? json) as Product;
});

/** First page of a product's reviews, raw API payload (array or `{ data: [] }`). */
export const getProductReviewsServer = cache(async (productId: string | number): Promise<unknown> => {
  return fetchProductApi(
    `/products/${productId}/reviews?page=1&limit=10`,
    REVIEWS_REVALIDATE_SECONDS,
    ['reviews'],
  );
});

const SIMILAR_REVALIDATE_SECONDS = 600;

/**
 * Products to show under a product page ("similar products"), best match first.
 * Never throws: a failed request just means the section is left out of the page.
 */
export const getSimilarProductsServer = cache(
  async (productId: string | number, limit = 10): Promise<Product[]> => {
    try {
      const json = (await fetchProductApi(
        `/products/${productId}/similar?limit=${limit}`,
        SIMILAR_REVALIDATE_SECONDS,
        ['products'],
      )) as { data?: Product[] } | Product[];
      const list = Array.isArray(json) ? json : json.data;
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  },
);
