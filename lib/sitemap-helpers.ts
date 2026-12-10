import { unstable_cache } from 'next/cache';

export const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';
const FALLBACK_PROD_API = 'https://api.safsafah.com/api';
const SITEMAP_FETCH_TIMEOUT_MS = 15000;

export interface SitemapUrlEntry {
  url: string;
  lastModified?: string;
  changeFrequency?:
    | 'always'
    | 'hourly'
    | 'daily'
    | 'weekly'
    | 'monthly'
    | 'yearly'
    | 'never';
  priority?: number;
  alternates?: {
    languages?: Record<string, string>;
  };
}

interface ProductSlug {
  slugEn?: string;
  slugAr?: string;
  updatedAt?: string;
}

interface CollectionSlugEntry {
  slug: string;
  productsCount: number;
  isIndexable: boolean;
  updatedAt?: string;
}

interface BlogSlugEntry {
  slug: string;
  hasAr: boolean;
  hasEn: boolean;
  updatedAt?: string;
}

export interface SeoLandingSitemapItem {
  slugEn?: string;
  slugAr?: string;
  isIndexable: boolean;
  updatedAt?: string;
}

function normalizeApiUrl(rawUrl?: string): string {
  if (!rawUrl || !rawUrl.trim()) return FALLBACK_PROD_API;
  return rawUrl.trim().replace(/\/api\/v1\/?$/, '/api').replace(/\/+$/, '');
}

export function toIsoLastModified(value: unknown): string | undefined {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : value.toISOString();
  }
  if (typeof value !== 'string') return undefined;
  const raw = value.trim();
  if (!raw) return undefined;
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(raw)
    ? `${raw.replace(' ', 'T')}Z`
    : raw;
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function renderUrlSetXml(entries: SitemapUrlEntry[]): string {
  const urlNodes = entries
    .map((entry) => {
      const lines: string[] = [`  <url>`, `    <loc>${escapeXml(entry.url)}</loc>`];
      const langs = entry.alternates?.languages;
      if (langs) {
        for (const [hreflang, href] of Object.entries(langs)) {
          if (!href) continue;
          lines.push(
            `    <xhtml:link rel="alternate" hreflang="${escapeXml(hreflang)}" href="${escapeXml(href)}" />`,
          );
        }
      }
      if (entry.lastModified) {
        lines.push(`    <lastmod>${escapeXml(entry.lastModified)}</lastmod>`);
      }
      if (entry.changeFrequency) {
        lines.push(`    <changefreq>${escapeXml(entry.changeFrequency)}</changefreq>`);
      }
      if (typeof entry.priority === 'number') {
        lines.push(`    <priority>${entry.priority.toFixed(1)}</priority>`);
      }
      lines.push(`  </url>`);
      return lines.join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    urlNodes,
    '</urlset>',
  ]
    .filter(Boolean)
    .join('\n');
}

export function renderSitemapIndexXml(
  sitemaps: Array<{ loc: string; lastModified?: string }>,
): string {
  const nodes = sitemaps
    .map((sm) => {
      const lines = [`  <sitemap>`, `    <loc>${escapeXml(sm.loc)}</loc>`];
      if (sm.lastModified) {
        lines.push(`    <lastmod>${escapeXml(sm.lastModified)}</lastmod>`);
      }
      lines.push(`  </sitemap>`);
      return lines.join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    nodes,
    '</sitemapindex>',
  ].join('\n');
}

function buildLocaleAlternates(
  arUrl?: string,
  enUrl?: string,
  defaultOrder: 'ar-first' | 'en-first' = 'ar-first',
) {
  const defaultUrl =
    defaultOrder === 'en-first' ? (enUrl ?? arUrl) : (arUrl ?? enUrl);
  if (!defaultUrl) return undefined;
  return {
    languages: {
      ...(enUrl ? { 'en-EG': enUrl } : {}),
      ...(arUrl ? { 'ar-EG': arUrl } : {}),
      'x-default': defaultUrl,
    },
  };
}

// ─── Static routes ────────────────────────────────────────────────────────────

const staticRoutes: {
  path: string;
  lastModified: string;
  changeFrequency: SitemapUrlEntry['changeFrequency'];
  priority: number;
}[] = [
  { path: '', lastModified: '2026-11-29T00:00:00.000Z', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/brands', lastModified: '2026-11-29T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/ingredients', lastModified: '2026-12-06T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/concerns', lastModified: '2026-12-06T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/refund-policy', lastModified: '2026-12-06T00:00:00.000Z', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/shipping-policy', lastModified: '2026-12-06T00:00:00.000Z', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/how-we-choose-suppliers', lastModified: '2026-12-11T00:00:00.000Z', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/landing/beauty-of-joseon-relief-sun-aqua-fresh', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/dr-althea-345-relief-cream', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/cicaplast-baume-b5', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/vichy-normaderm', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/tetra-glow', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
];

// ─── Fetchers with production fallback ────────────────────────────────────────

function mapProduct(p: any): ProductSlug {
  return {
    slugEn: typeof p?.slugEn === 'string' && p.slugEn.trim() ? p.slugEn.trim() : undefined,
    slugAr: typeof p?.slugAr === 'string' && p.slugAr.trim() ? p.slugAr.trim() : undefined,
    updatedAt: toIsoLastModified(p?.updated_at ?? p?.updatedAt),
  };
}

async function fetchProductsFromApi(baseUrl: string): Promise<ProductSlug[]> {
  const firstRes = await fetch(`${baseUrl}/products?limit=100&per_page=100&page=1`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(SITEMAP_FETCH_TIMEOUT_MS),
  });

  if (!firstRes.ok) {
    throw new Error(`Products API responded with ${firstRes.status} (${baseUrl})`);
  }

  const firstData = await firstRes.json();
  const rawFirstList: any[] = firstData.data ?? [];
  const products: ProductSlug[] = rawFirstList.map(mapProduct);
  const lastPage: number = Number(firstData.meta?.last_page) || 1;

  if (lastPage > 1) {
    const remainingPages = Array.from({ length: lastPage - 1 }, (_, i) => i + 2);
    const BATCH_SIZE = 3;

    for (let i = 0; i < remainingPages.length; i += BATCH_SIZE) {
      const batch = remainingPages.slice(i, i + BATCH_SIZE);
      const batchResults = await Promise.allSettled(
        batch.map(async (page) => {
          const res = await fetch(`${baseUrl}/products?limit=100&per_page=100&page=${page}`, {
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(SITEMAP_FETCH_TIMEOUT_MS),
          });
          if (!res.ok) throw new Error(`Page ${page} failed with ${res.status}`);
          const json = await res.json();
          return (json.data ?? []).map(mapProduct) as ProductSlug[];
        }),
      );

      for (const res of batchResults) {
        if (res.status === 'fulfilled') {
          products.push(...res.value);
        }
      }
    }
  }

  return products;
}

const getCachedProductSlugs = unstable_cache(
  async (): Promise<ProductSlug[]> => {
    const primaryApi = normalizeApiUrl(process.env.NEXT_PUBLIC_API_BASE_URL);
    try {
      return await fetchProductsFromApi(primaryApi);
    } catch (primaryErr) {
      if (primaryApi !== FALLBACK_PROD_API) {
        try {
          return await fetchProductsFromApi(FALLBACK_PROD_API);
        } catch {
          throw primaryErr;
        }
      }
      throw primaryErr;
    }
  },
  ['sitemap-products-slugs-v3'],
  { revalidate: 3600 },
);

function mapCollectionEntry(item: any): CollectionSlugEntry | null {
  const slug = typeof item?.slug === 'string' && item.slug.trim() ? item.slug.trim() : null;
  if (!slug) return null;
  const isIndexable = (item?.isIndexable ?? item?.is_indexable) !== false;
  return {
    slug,
    productsCount: Number(item?.productsCount ?? item?.products_count ?? 0),
    isIndexable,
    updatedAt: toIsoLastModified(item?.updated_at ?? item?.updatedAt),
  };
}

function flattenCategoryEntries(nodes: any[]): CollectionSlugEntry[] {
  const result: CollectionSlugEntry[] = [];
  const seen = new Set<string>();
  const walk = (list: any[]) => {
    for (const node of list) {
      const mapped = mapCollectionEntry(node);
      if (mapped && !seen.has(mapped.slug)) {
        seen.add(mapped.slug);
        result.push(mapped);
      }
      if (Array.isArray(node?.children) && node.children.length > 0) {
        walk(node.children);
      }
    }
  };
  walk(nodes);
  return result;
}

async function fetchListWithFallback<T>(
  endpoint: string,
  transform: (items: any[]) => T[],
): Promise<T[]> {
  const primaryApi = normalizeApiUrl(process.env.NEXT_PUBLIC_API_BASE_URL);
  const attempt = async (baseUrl: string): Promise<T[]> => {
    const res = await fetch(`${baseUrl}${endpoint}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(SITEMAP_FETCH_TIMEOUT_MS),
    });
    if (!res.ok) {
      throw new Error(`${endpoint} API responded with ${res.status} (${baseUrl})`);
    }
    const json = await res.json();
    const items = Array.isArray(json) ? json : (json?.data ?? []);
    return transform(Array.isArray(items) ? items : []);
  };

  try {
    return await attempt(primaryApi);
  } catch (primaryErr) {
    if (primaryApi !== FALLBACK_PROD_API) {
      return await attempt(FALLBACK_PROD_API);
    }
    throw primaryErr;
  }
}

const getCachedCategorySlugs = unstable_cache(
  () => fetchListWithFallback('/categories', flattenCategoryEntries),
  ['sitemap-category-slugs-v2'],
  { revalidate: 3600 },
);

const getCachedBrandSlugs = unstable_cache(
  () =>
    fetchListWithFallback('/brands', (items) =>
      items.map(mapCollectionEntry).filter((b): b is CollectionSlugEntry => b !== null),
    ),
  ['sitemap-brand-slugs-v2'],
  { revalidate: 3600 },
);

function mapBlogEntry(raw: any): BlogSlugEntry | null {
  const slug = typeof raw?.slug === 'string' && raw.slug.trim() ? raw.slug.trim() : null;
  if (!slug) return null;

  const titleAr = typeof (raw?.titleAr ?? raw?.title_ar) === 'string' ? (raw.titleAr ?? raw.title_ar).trim() : '';
  const titleEn = typeof (raw?.titleEn ?? raw?.title_en) === 'string' ? (raw.titleEn ?? raw.title_en).trim() : '';
  const contentAr = typeof (raw?.contentAr ?? raw?.content_ar) === 'string' ? (raw.contentAr ?? raw.content_ar).trim() : '';
  const contentEn = typeof (raw?.contentEn ?? raw?.content_en) === 'string' ? (raw.contentEn ?? raw.content_en).trim() : '';

  return {
    slug,
    hasAr: Boolean(titleAr && contentAr),
    hasEn: Boolean(titleEn && contentEn),
    updatedAt: toIsoLastModified(
      raw?.updated_at ?? raw?.updatedAt ?? raw?.published_at ?? raw?.publishedAt,
    ),
  };
}

async function fetchBlogsFromApi(baseUrl: string): Promise<BlogSlugEntry[]> {
  const firstRes = await fetch(`${baseUrl}/blogs?limit=100&per_page=100&page=1`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(SITEMAP_FETCH_TIMEOUT_MS),
  });
  if (!firstRes.ok) {
    throw new Error(`Blogs API responded with ${firstRes.status} (${baseUrl})`);
  }

  const firstData = await firstRes.json();
  const rawFirstList: any[] = firstData.data ?? [];
  const blogs: BlogSlugEntry[] = rawFirstList
    .map(mapBlogEntry)
    .filter((b): b is BlogSlugEntry => b !== null);
  const lastPage: number = Number(firstData.meta?.last_page) || 1;

  if (lastPage > 1) {
    const remainingPages = Array.from({ length: lastPage - 1 }, (_, i) => i + 2);
    const BATCH_SIZE = 3;

    for (let i = 0; i < remainingPages.length; i += BATCH_SIZE) {
      const batch = remainingPages.slice(i, i + BATCH_SIZE);
      const batchResults = await Promise.allSettled(
        batch.map(async (page) => {
          const res = await fetch(`${baseUrl}/blogs?limit=100&per_page=100&page=${page}`, {
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(SITEMAP_FETCH_TIMEOUT_MS),
          });
          if (!res.ok) throw new Error(`Blog page ${page} failed with ${res.status}`);
          const json = await res.json();
          return (json.data ?? [])
            .map(mapBlogEntry)
            .filter((b: BlogSlugEntry | null): b is BlogSlugEntry => b !== null);
        }),
      );

      for (const res of batchResults) {
        if (res.status === 'fulfilled') {
          blogs.push(...res.value);
        }
      }
    }
  }

  return blogs;
}

const getCachedBlogSlugs = unstable_cache(
  async (): Promise<BlogSlugEntry[]> => {
    const primaryApi = normalizeApiUrl(process.env.NEXT_PUBLIC_API_BASE_URL);
    try {
      return await fetchBlogsFromApi(primaryApi);
    } catch (primaryErr) {
      if (primaryApi !== FALLBACK_PROD_API) {
        return await fetchBlogsFromApi(FALLBACK_PROD_API);
      }
      throw primaryErr;
    }
  },
  ['sitemap-blog-slugs-v3'],
  { revalidate: 300 },
);

function mapSeoLandingSitemapItem(raw: any): SeoLandingSitemapItem {
  const slugEnRaw = raw?.slugEn ?? raw?.slug_en;
  const slugArRaw = raw?.slugAr ?? raw?.slug_ar;
  return {
    slugEn: typeof slugEnRaw === 'string' && slugEnRaw.trim() ? slugEnRaw.trim() : undefined,
    slugAr: typeof slugArRaw === 'string' && slugArRaw.trim() ? slugArRaw.trim() : undefined,
    isIndexable: (raw?.isIndexable ?? raw?.is_indexable) === true,
    updatedAt: toIsoLastModified(raw?.updated_at ?? raw?.updatedAt),
  };
}

const getCachedIngredientSlugs = unstable_cache(
  () =>
    fetchListWithFallback('/active-ingredients', (items) =>
      items.map(mapSeoLandingSitemapItem),
    ),
  ['sitemap-active-ingredients-v1'],
  { revalidate: 900 },
);

const getCachedConcernSlugs = unstable_cache(
  () =>
    fetchListWithFallback('/skin-concerns', (items) =>
      items.map(mapSeoLandingSitemapItem),
    ),
  ['sitemap-skin-concerns-v1'],
  { revalidate: 900 },
);

function getLatestIsoDate(values: Array<string | undefined>): string | undefined {
  let latestMs = -Infinity;
  let latestIso: string | undefined;
  for (const val of values) {
    const iso = toIsoLastModified(val);
    if (!iso) continue;
    const ms = Date.parse(iso);
    if (ms > latestMs) {
      latestMs = ms;
      latestIso = iso;
    }
  }
  return latestIso;
}

export async function buildStoreSitemapEntries(): Promise<SitemapUrlEntry[]> {
  const entries: SitemapUrlEntry[] = [];

  const [productsResult, categoriesResult, brandsResult, blogsResult] =
    await Promise.allSettled([
      getCachedProductSlugs(),
      getCachedCategorySlugs(),
      getCachedBrandSlugs(),
      getCachedBlogSlugs(),
    ]);

  const products = productsResult.status === 'fulfilled' ? productsResult.value : [];
  const categories = categoriesResult.status === 'fulfilled' ? categoriesResult.value : [];
  const brands = brandsResult.status === 'fulfilled' ? brandsResult.value : [];
  const blogs = blogsResult.status === 'fulfilled' ? blogsResult.value : [];

  const latestCatalogUpdate = getLatestIsoDate([
    ...products.map((p) => p.updatedAt),
    ...categories.map((c) => c.updatedAt),
    ...brands.map((b) => b.updatedAt),
    ...blogs.map((b) => b.updatedAt),
  ]);

  const latestBrandsUpdate = getLatestIsoDate(brands.map((b) => b.updatedAt));

  for (const route of staticRoutes) {
    const arUrl = `${BASE_URL}/ar${route.path}`;
    const enUrl = `${BASE_URL}/en${route.path}`;
    const defaultOrder =
      route.path === '/ingredients' || route.path === '/concerns'
        ? 'en-first'
        : 'ar-first';
    const alternates = buildLocaleAlternates(arUrl, enUrl, defaultOrder);
    const lastModified =
      route.path === '' && latestCatalogUpdate
        ? latestCatalogUpdate
        : route.path === '/brands' && latestBrandsUpdate
          ? latestBrandsUpdate
          : route.lastModified;

    entries.push(
      {
        url: enUrl,
        lastModified,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates,
      },
      {
        url: arUrl,
        lastModified,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates,
      },
    );
  }

  for (const product of products) {
    if (!product.slugEn && !product.slugAr) continue;

    const modified = toIsoLastModified(product.updatedAt);
    const arUrl = product.slugAr ? `${BASE_URL}/ar/product/${product.slugAr}` : undefined;
    const enUrl = product.slugEn ? `${BASE_URL}/en/product/${product.slugEn}` : undefined;
    const alternates = buildLocaleAlternates(arUrl, enUrl);

    if (enUrl) {
      entries.push({
        url: enUrl,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'weekly',
        priority: 0.8,
        ...(alternates ? { alternates } : {}),
      });
    }
    if (arUrl) {
      entries.push({
        url: arUrl,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'weekly',
        priority: 0.8,
        ...(alternates ? { alternates } : {}),
      });
    }
  }

  const pushCollectionEntries = (
    items: CollectionSlugEntry[],
    segment: 'category' | 'brand',
  ) => {
    for (const item of items) {
      if (!item.isIndexable || item.productsCount <= 0) continue;

      const modified = toIsoLastModified(item.updatedAt);
      const arUrl = `${BASE_URL}/ar/${segment}/${item.slug}`;
      const enUrl = `${BASE_URL}/en/${segment}/${item.slug}`;
      const alternates = buildLocaleAlternates(arUrl, enUrl);

      entries.push(
        {
          url: enUrl,
          ...(modified ? { lastModified: modified } : {}),
          changeFrequency: 'weekly',
          priority: 0.8,
          alternates,
        },
        {
          url: arUrl,
          ...(modified ? { lastModified: modified } : {}),
          changeFrequency: 'weekly',
          priority: 0.8,
          alternates,
        },
      );
    }
  };

  pushCollectionEntries(categories, 'category');
  pushCollectionEntries(brands, 'brand');

  const latestBlogModified = getLatestIsoDate(blogs.map((b) => b.updatedAt));
  const blogIndexAlternates = buildLocaleAlternates(
    `${BASE_URL}/ar/blog`,
    `${BASE_URL}/en/blog`,
  );

  entries.push(
    {
      url: `${BASE_URL}/en/blog`,
      ...(latestBlogModified ? { lastModified: latestBlogModified } : {}),
      changeFrequency: 'daily',
      priority: 0.8,
      alternates: blogIndexAlternates,
    },
    {
      url: `${BASE_URL}/ar/blog`,
      ...(latestBlogModified ? { lastModified: latestBlogModified } : {}),
      changeFrequency: 'daily',
      priority: 0.8,
      alternates: blogIndexAlternates,
    },
  );

  for (const blog of blogs) {
    if (!blog.hasAr && !blog.hasEn) continue;
    const modified = toIsoLastModified(blog.updatedAt);
    const arUrl = blog.hasAr ? `${BASE_URL}/ar/blog/${blog.slug}` : undefined;
    const enUrl = blog.hasEn ? `${BASE_URL}/en/blog/${blog.slug}` : undefined;
    const alternates = buildLocaleAlternates(arUrl, enUrl);

    if (arUrl) {
      entries.push({
        url: arUrl,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'weekly',
        priority: 0.7,
        ...(alternates ? { alternates } : {}),
      });
    }
    if (enUrl) {
      entries.push({
        url: enUrl,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'weekly',
        priority: 0.7,
        ...(alternates ? { alternates } : {}),
      });
    }
  }

  return entries;
}

export async function buildSeoLandingSitemapEntries(
  kind: 'ingredient' | 'concern',
): Promise<SitemapUrlEntry[]> {
  let items: SeoLandingSitemapItem[] = [];
  try {
    items =
      kind === 'ingredient'
        ? await getCachedIngredientSlugs()
        : await getCachedConcernSlugs();
  } catch (err) {
    console.warn(`[sitemap-${kind}s] Failed to fetch slugs:`, err);
    return [];
  }

  const segment = kind === 'ingredient' ? 'ingredient' : 'concern';
  const entries: SitemapUrlEntry[] = [];

  for (const item of items) {
    if (!item.isIndexable) continue;
    const slugEn = item.slugEn || item.slugAr;
    const slugAr = item.slugAr || item.slugEn;
    if (!slugEn && !slugAr) continue;

    const enUrl = slugEn ? `${BASE_URL}/en/${segment}/${slugEn}` : undefined;
    const arUrl = slugAr ? `${BASE_URL}/ar/${segment}/${slugAr}` : undefined;
    const alternates = buildLocaleAlternates(arUrl, enUrl, 'en-first');
    const modified = toIsoLastModified(item.updatedAt);

    if (enUrl) {
      entries.push({
        url: enUrl,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'weekly',
        priority: 0.8,
        ...(alternates ? { alternates } : {}),
      });
    }

    if (arUrl) {
      entries.push({
        url: arUrl,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'weekly',
        priority: 0.8,
        ...(alternates ? { alternates } : {}),
      });
    }
  }

  return entries;
}
