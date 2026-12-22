import { unstable_cache } from 'next/cache';
import { field, isRecord, textOrNull } from '@/lib/api/raw';
import { fetchAllPages, fetchList } from '@/lib/sitemap-fetch';

export const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';
const FALLBACK_PROD_API = 'https://api.safsafah.com/api';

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
  { path: '/privacy-policy', lastModified: '2026-12-12T00:00:00.000Z', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/collaborate', lastModified: '2026-12-11T00:00:00.000Z', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/how-we-choose-suppliers', lastModified: '2026-12-11T00:00:00.000Z', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/landing/beauty-of-joseon-relief-sun-aqua-fresh', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/dr-althea-345-relief-cream', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/cicaplast-baume-b5', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/vichy-normaderm', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/karseell-purple-hair-mask', lastModified: '2026-12-14T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/tetra-glow', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/anua-azelaic-acid-serum', lastModified: '2026-12-20T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/cosrx-salicylic-acid-cleanser', lastModified: '2026-12-20T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/medicube-deep-vita-c-pad', lastModified: '2026-12-22T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/cerave-moisturizing-cream', lastModified: '2026-12-22T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/bioderma-sebium-hydra', lastModified: '2026-12-22T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
];

// ─── Fetchers with production fallback ────────────────────────────────────────

function mapProduct(p: unknown): ProductSlug {
  return {
    slugEn: textOrNull(field(p, 'slugEn')) ?? undefined,
    slugAr: textOrNull(field(p, 'slugAr')) ?? undefined,
    updatedAt: toIsoLastModified(field(p, 'updated_at') ?? field(p, 'updatedAt')),
  };
}

async function fetchProductsFromApi(baseUrl: string): Promise<ProductSlug[]> {
  const items = await fetchAllPages(baseUrl, '/products');
  return items.map(mapProduct);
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
  ['sitemap-products-slugs-v4'],
  { revalidate: 3600 },
);

function mapCollectionEntry(item: unknown): CollectionSlugEntry | null {
  const slug = textOrNull(field(item, 'slug'));
  if (!slug) return null;
  return {
    slug,
    productsCount: Number(field(item, 'productsCount') ?? 0),
    isIndexable: field(item, 'isIndexable') !== false,
    updatedAt: toIsoLastModified(field(item, 'updated_at') ?? field(item, 'updatedAt')),
  };
}

function flattenCategoryEntries(nodes: unknown[]): CollectionSlugEntry[] {
  const result: CollectionSlugEntry[] = [];
  const seen = new Set<string>();
  const walk = (list: unknown[]) => {
    for (const node of list) {
      const mapped = mapCollectionEntry(node);
      if (mapped && !seen.has(mapped.slug)) {
        seen.add(mapped.slug);
        result.push(mapped);
      }
      const children = isRecord(node) ? node.children : undefined;
      if (Array.isArray(children) && children.length > 0) {
        walk(children);
      }
    }
  };
  walk(nodes);
  return result;
}

async function fetchListWithFallback<T>(
  endpoint: string,
  transform: (items: unknown[]) => T[],
): Promise<T[]> {
  const primaryApi = normalizeApiUrl(process.env.NEXT_PUBLIC_API_BASE_URL);
  try {
    return transform(await fetchList(primaryApi, endpoint));
  } catch (primaryErr) {
    if (primaryApi !== FALLBACK_PROD_API) {
      return transform(await fetchList(FALLBACK_PROD_API, endpoint));
    }
    throw primaryErr;
  }
}

const getCachedCategorySlugs = unstable_cache(
  () => fetchListWithFallback('/categories', flattenCategoryEntries),
  ['sitemap-category-slugs-v3'],
  { revalidate: 3600 },
);

const getCachedBrandSlugs = unstable_cache(
  () =>
    fetchListWithFallback('/brands', (items) =>
      items.map(mapCollectionEntry).filter((b): b is CollectionSlugEntry => b !== null),
    ),
  ['sitemap-brand-slugs-v3'],
  { revalidate: 3600 },
);

function mapBlogEntry(raw: unknown): BlogSlugEntry | null {
  const slug = textOrNull(field(raw, 'slug'));
  if (!slug) return null;

  const has = (key: string) => textOrNull(field(raw, key)) !== null;

  return {
    slug,
    hasAr: has('titleAr') && has('contentAr'),
    hasEn: has('titleEn') && has('contentEn'),
    updatedAt: toIsoLastModified(
      field(raw, 'updated_at') ?? field(raw, 'updatedAt') ?? field(raw, 'published_at') ?? field(raw, 'publishedAt'),
    ),
  };
}

async function fetchBlogsFromApi(baseUrl: string): Promise<BlogSlugEntry[]> {
  const items = await fetchAllPages(baseUrl, '/blogs');
  return items.map(mapBlogEntry).filter((b): b is BlogSlugEntry => b !== null);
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
  ['sitemap-blog-slugs-v4'],
  { revalidate: 300 },
);

function mapSeoLandingSitemapItem(raw: unknown): SeoLandingSitemapItem {
  return {
    slugEn: textOrNull(field(raw, 'slugEn')) ?? undefined,
    slugAr: textOrNull(field(raw, 'slugAr')) ?? undefined,
    isIndexable: field(raw, 'isIndexable') === true,
    updatedAt: toIsoLastModified(field(raw, 'updated_at') ?? field(raw, 'updatedAt')),
  };
}

const getCachedIngredientSlugs = unstable_cache(
  () =>
    fetchListWithFallback('/active-ingredients', (items) =>
      items.map(mapSeoLandingSitemapItem),
    ),
  ['sitemap-active-ingredients-v2'],
  { revalidate: 900 },
);

const getCachedConcernSlugs = unstable_cache(
  () =>
    fetchListWithFallback('/skin-concerns', (items) =>
      items.map(mapSeoLandingSitemapItem),
    ),
  ['sitemap-skin-concerns-v2'],
  { revalidate: 900 },
);

const getCachedRoutineSlugs = unstable_cache(
  () =>
    fetchListWithFallback('/routines?limit=50', (items) =>
      items.map(mapSeoLandingSitemapItem),
    ),
  ['sitemap-routines-v1'],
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

  // Promise.all on purpose: if any source fails the whole sitemap fails, so the
  // route answers 503 instead of serving only the ~30 static URLs.
  const [products, categories, brands, blogs] = await Promise.all([
    getCachedProductSlugs(),
    getCachedCategorySlugs(),
    getCachedBrandSlugs(),
    getCachedBlogSlugs(),
  ]);

  if (products.length === 0) {
    throw new Error('[sitemap-store] Products API returned no products');
  }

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
  kind: 'ingredient' | 'concern' | 'routine',
): Promise<SitemapUrlEntry[]> {
  // Errors propagate so the route answers 503 rather than an empty sitemap.
  const items: SeoLandingSitemapItem[] =
    kind === 'ingredient'
      ? await getCachedIngredientSlugs()
      : kind === 'routine'
        ? await getCachedRoutineSlugs()
        : await getCachedConcernSlugs();

  const segment = kind;
  const entries: SitemapUrlEntry[] = [];

  // The routines list is only worth listing once at least one routine is.
  if (kind === 'routine' && items.some((item) => item.isIndexable)) {
    const enUrl = `${BASE_URL}/en/routines`;
    const arUrl = `${BASE_URL}/ar/routines`;
    const alternates = buildLocaleAlternates(arUrl, enUrl, 'en-first');
    const latest = getLatestIsoDate(items.map((item) => item.updatedAt));
    for (const url of [enUrl, arUrl]) {
      entries.push({
        url,
        ...(latest ? { lastModified: latest } : {}),
        changeFrequency: 'weekly',
        priority: 0.8,
        ...(alternates ? { alternates } : {}),
      });
    }
  }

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
