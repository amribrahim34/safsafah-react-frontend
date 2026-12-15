import { env } from '@/config';
import { encodeSlugSegment } from '@/lib/seo';
import { stripHtmlTags } from '@/lib/api/server';
import type { Product } from '@/types/models/product';

/**
 * Server-side, read-only catalog access shared by the agent-facing endpoints
 * (the MCP server at /api/mcp and the Markdown responses). Cached briefly so
 * agent traffic doesn't hammer the Laravel API.
 */

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

const REVALIDATE_SECONDS = 60;

export interface CatalogSearchInput {
  query?: string;
  minPrice?: number;
  maxPrice?: number;
  sale?: boolean;
  page?: number;
  limit?: number;
}

export type AgentLocale = 'ar' | 'en';

async function fetchApi(path: string): Promise<unknown> {
  const res = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}${path}`, {
    headers: { Accept: 'application/json' },
    next: { revalidate: REVALIDATE_SECONDS, tags: ['products'] },
    signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Catalog API request failed with status ${res.status}`);
  return res.json();
}

export function productUrl(product: Product, locale: AgentLocale): string {
  const slug =
    locale === 'ar'
      ? (product.slugAr ?? product.slugEn ?? product.id)
      : (product.slugEn ?? product.slugAr ?? product.id);
  return `${SITE_URL}/${locale}/product/${encodeSlugSegment(String(slug))}`;
}

export function summarizeProduct(product: Product, locale: AgentLocale) {
  return {
    id: product.id,
    nameEn: product.nameEn,
    nameAr: product.nameAr,
    brand: product.brand ? { nameEn: product.brand.nameEn, nameAr: product.brand.nameAr } : null,
    price: product.price,
    finalPrice: product.finalPrice ?? product.price,
    originalPrice: product.originalPrice,
    discountPercentage: product.discountPercentage,
    currency: 'EGP',
    onSale: Boolean(product.onSale),
    inStock: product.inStock ?? (product.stock !== undefined ? product.stock > 0 : true),
    averageRating: product.averageRating,
    ratingCount: product.ratingCount,
    url: productUrl(product, locale),
  };
}

export async function searchCatalog(input: CatalogSearchInput) {
  const params = new URLSearchParams();
  const page = input.page && input.page >= 1 ? Math.floor(input.page) : 1;
  const limit = input.limit && input.limit >= 1 ? Math.min(24, Math.floor(input.limit)) : 12;
  params.set('page', String(page));
  params.set('limit', String(limit));
  if (input.query?.trim()) params.set('searchQuery', input.query.trim());
  if (typeof input.minPrice === 'number' && input.minPrice >= 0) params.set('minPrice', String(input.minPrice));
  if (typeof input.maxPrice === 'number' && input.maxPrice >= 0) params.set('maxPrice', String(input.maxPrice));
  if (typeof input.sale === 'boolean') params.set('sale', input.sale ? '1' : '0');

  const json = (await fetchApi(`/products?${params.toString()}`)) as {
    data?: Product[];
    meta?: { total?: number; current_page?: number; per_page?: number };
  } | null;

  return {
    products: json?.data ?? [],
    total: json?.meta?.total ?? 0,
    page: json?.meta?.current_page ?? page,
    limit: json?.meta?.per_page ?? limit,
  };
}

/** One product by numeric id or slug (Arabic or English). Null when it doesn't exist. */
export async function getCatalogProduct(idOrSlug: string): Promise<Product | null> {
  const key = idOrSlug.trim();
  if (!key) return null;
  const json = (await fetchApi(`/products/${encodeSlugSegment(key)}`)) as
    | { data?: Product }
    | Product
    | null;
  if (!json) return null;
  return ((json as { data?: Product }).data ?? json) as Product;
}

export function productDescription(product: Product, locale: AgentLocale): string {
  const raw = (locale === 'ar' ? product.descriptionAr : product.descriptionEn) ?? '';
  return stripHtmlTags(String(raw)).replace(/\s+/g, ' ').trim();
}
