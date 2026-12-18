import { cache } from 'react';
import { buildHomeProductQuery, type HomeQueryFilters } from '@/lib/home-links';
import type { HomeCategory, HomeProduct, Product } from '@/types';
import { fetchApiJson } from './collections';

/** Homepage data changes slowly; cache it so visits don't each hit the API. */
const HOME_REVALIDATE_SECONDS = 600;

async function fetchList<T>(path: string, tags: string[]): Promise<T[]> {
  const res = await fetchApiJson<T[]>(path, { revalidate: HOME_REVALIDATE_SECONDS, tags });
  return res.status === 'ok' && Array.isArray(res.data) ? res.data : [];
}

export const getNewArrivalsServer = cache(() =>
  fetchList<HomeProduct>('/home/new-arrival-products', ['home-products']),
);

export const getBestSellersServer = cache(() =>
  fetchList<HomeProduct>('/home/best-seller-products', ['home-products']),
);

export const getHomeCategoriesServer = cache(() =>
  fetchList<HomeCategory>('/home/categories', ['categories']),
);

/** Cached per query string, so the same section is fetched once per render. */
export const getHomeProductsServer = cache((query: string) =>
  fetchList<Product>(`/products?${query}`, ['home-products']),
);

export function getHomeSectionProducts(filters: HomeQueryFilters, limit = 6) {
  return getHomeProductsServer(buildHomeProductQuery(filters, limit));
}

/** Hand-picked products by id, in the given order. Missing and out-of-stock ones are skipped. */
export async function getHomeProductsByIds(ids: readonly number[]): Promise<Product[]> {
  const results = await Promise.all(
    ids.map((id) =>
      fetchApiJson<Product>(`/products/${id}`, {
        revalidate: HOME_REVALIDATE_SECONDS,
        tags: ['home-products'],
      }),
    ),
  );
  return results.flatMap((res) => (res.status === 'ok' && res.data.inStock !== false ? [res.data] : []));
}
