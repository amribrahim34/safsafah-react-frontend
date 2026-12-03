import { unstable_cache } from 'next/cache'
import type { MetadataRoute } from 'next'

export const revalidate = 300

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com'
const FALLBACK_PROD_API = 'https://api.safsafah.com/api'
const SITEMAP_FETCH_TIMEOUT_MS = 15000

function normalizeApiUrl(rawUrl?: string): string {
  if (!rawUrl || !rawUrl.trim()) return FALLBACK_PROD_API
  return rawUrl.trim().replace(/\/api\/v1\/?$/, '/api').replace(/\/+$/, '')
}

function toIsoLastModified(value: unknown): string | undefined {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : value.toISOString()
  }
  if (typeof value !== 'string') return undefined
  const raw = value.trim()
  if (!raw) return undefined
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}(?:\.\d+)?$/.test(raw)
    ? `${raw.replace(' ', 'T')}Z`
    : raw
  const parsed = new Date(normalized)
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString()
}

// ─── Static routes ────────────────────────────────────────────────────────────
// Use real ISO 8601 last-modified dates — not new Date() — so Google doesn't
// think these pages change on every crawl.

const staticRoutes: {
  path: string
  lastModified: string
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
  priority: number
}[] = [
  { path: '', lastModified: '2026-11-29T00:00:00.000Z', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/brands', lastModified: '2026-11-29T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/landing/beauty-of-joseon-relief-sun-aqua-fresh', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/dr-althea-345-relief-cream', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/cicaplast-baume-b5', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/vichy-normaderm', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/tetra-glow', lastModified: '2026-11-25T00:00:00.000Z', changeFrequency: 'weekly', priority: 0.9 },
]

// ─── Types ────────────────────────────────────────────────────────────────────

interface ProductSlug {
  slugEn?: string
  slugAr?: string
  updatedAt?: string
}

interface CollectionSlugEntry {
  slug: string
  productsCount: number
  isIndexable: boolean
  updatedAt?: string
}

interface BlogSlugEntry {
  slug: string
  hasAr: boolean
  hasEn: boolean
  updatedAt?: string
}

function mapProduct(p: any): ProductSlug {
  return {
    slugEn: typeof p?.slugEn === 'string' && p.slugEn.trim() ? p.slugEn.trim() : undefined,
    slugAr: typeof p?.slugAr === 'string' && p.slugAr.trim() ? p.slugAr.trim() : undefined,
    updatedAt: toIsoLastModified(p?.updated_at ?? p?.updatedAt),
  }
}

// ─── API Product Fetcher ───────────────────────────────────────────────────────

async function fetchProductsFromApi(baseUrl: string): Promise<ProductSlug[]> {
  // Use limit=100 and per_page=100 so Laravel accepts the batch size
  const firstRes = await fetch(`${baseUrl}/products?limit=100&per_page=100&page=1`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(SITEMAP_FETCH_TIMEOUT_MS),
  })

  if (!firstRes.ok) {
    throw new Error(`Products API responded with ${firstRes.status} (${baseUrl})`)
  }

  const firstData = await firstRes.json()
  const rawFirstList: any[] = firstData.data ?? []
  const products: ProductSlug[] = rawFirstList.map(mapProduct)
  const lastPage: number = Number(firstData.meta?.last_page) || 1

  // Fetch all remaining pages in controlled batches (batch size 3) to prevent overwhelming PHP-FPM
  if (lastPage > 1) {
    const remainingPages = Array.from({ length: lastPage - 1 }, (_, i) => i + 2)
    const BATCH_SIZE = 3

    for (let i = 0; i < remainingPages.length; i += BATCH_SIZE) {
      const batch = remainingPages.slice(i, i + BATCH_SIZE)
      const batchResults = await Promise.allSettled(
        batch.map(async (page) => {
          const res = await fetch(`${baseUrl}/products?limit=100&per_page=100&page=${page}`, {
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(SITEMAP_FETCH_TIMEOUT_MS),
          })
          if (!res.ok) throw new Error(`Page ${page} failed with ${res.status}`)
          const json = await res.json()
          return (json.data ?? []).map(mapProduct) as ProductSlug[]
        })
      )

      for (const res of batchResults) {
        if (res.status === 'fulfilled') {
          products.push(...res.value)
        } else {
          console.warn('[sitemap] Failed fetching product page:', res.reason)
        }
      }
    }
  }

  return products
}

// ─── Cached product fetcher ───────────────────────────────────────────────────
// unstable_cache persists the last successful result across revalidations.
// If the API is down when Next.js tries to refresh, the stale product list is
// served instead of an empty sitemap.

const getCachedProductSlugs = unstable_cache(
  async (): Promise<ProductSlug[]> => {
    const primaryApi = normalizeApiUrl(process.env.NEXT_PUBLIC_API_BASE_URL)

    try {
      return await fetchProductsFromApi(primaryApi)
    } catch (primaryErr) {
      // If primary API (e.g. localhost during build or misconfigured URL) fails, fallback to production API
      if (primaryApi !== FALLBACK_PROD_API) {
        console.warn(`[sitemap] Primary API (${primaryApi}) failed. Retrying with production API (${FALLBACK_PROD_API})...`, primaryErr)
        try {
          return await fetchProductsFromApi(FALLBACK_PROD_API)
        } catch (fallbackErr) {
          console.error('[sitemap] Production fallback API also failed:', fallbackErr)
          throw fallbackErr
        }
      }
      throw primaryErr
    }
  },
  ['sitemap-products-slugs-v3'], // cache key
  { revalidate: 3600 }           // refresh every hour; stale value kept on error
)

function mapCollectionEntry(item: any): CollectionSlugEntry | null {
  const slug = typeof item?.slug === 'string' && item.slug.trim() ? item.slug.trim() : null
  if (!slug) return null
  const isIndexable = (item?.isIndexable ?? item?.is_indexable) !== false
  return {
    slug,
    productsCount: Number(item?.productsCount ?? item?.products_count ?? 0),
    isIndexable,
    updatedAt: toIsoLastModified(item?.updated_at ?? item?.updatedAt),
  }
}

function flattenCategoryEntries(nodes: any[]): CollectionSlugEntry[] {
  const result: CollectionSlugEntry[] = []
  const seen = new Set<string>()
  const walk = (list: any[]) => {
    for (const node of list) {
      const mapped = mapCollectionEntry(node)
      if (mapped && !seen.has(mapped.slug)) {
        seen.add(mapped.slug)
        result.push(mapped)
      }
      if (Array.isArray(node?.children) && node.children.length > 0) {
        walk(node.children)
      }
    }
  }
  walk(nodes)
  return result
}

async function fetchCollectionWithFallback<T>(
  endpoint: string,
  transform: (items: any[]) => T[],
): Promise<T[]> {
  const primaryApi = normalizeApiUrl(process.env.NEXT_PUBLIC_API_BASE_URL)
  const attempt = async (baseUrl: string): Promise<T[]> => {
    const res = await fetch(`${baseUrl}${endpoint}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(SITEMAP_FETCH_TIMEOUT_MS),
    })
    if (!res.ok) {
      throw new Error(`${endpoint} API responded with ${res.status} (${baseUrl})`)
    }
    const json = await res.json()
    const items = Array.isArray(json) ? json : (json?.data ?? [])
    return transform(Array.isArray(items) ? items : [])
  }

  try {
    return await attempt(primaryApi)
  } catch (primaryErr) {
    if (primaryApi !== FALLBACK_PROD_API) {
      console.warn(`[sitemap] Primary API (${primaryApi}) failed for ${endpoint}. Retrying production API...`, primaryErr)
      return await attempt(FALLBACK_PROD_API)
    }
    throw primaryErr
  }
}

const getCachedCategorySlugs = unstable_cache(
  () => fetchCollectionWithFallback('/categories', flattenCategoryEntries),
  ['sitemap-category-slugs-v2'],
  { revalidate: 3600 },
)

const getCachedBrandSlugs = unstable_cache(
  () =>
    fetchCollectionWithFallback('/brands', (items) =>
      items.map(mapCollectionEntry).filter((b): b is CollectionSlugEntry => b !== null),
    ),
  ['sitemap-brand-slugs-v2'],
  { revalidate: 3600 },
)

function mapBlogEntry(raw: any): BlogSlugEntry | null {
  const slug = typeof raw?.slug === 'string' && raw.slug.trim() ? raw.slug.trim() : null
  if (!slug) return null

  const titleAr = typeof (raw?.titleAr ?? raw?.title_ar) === 'string' ? (raw.titleAr ?? raw.title_ar).trim() : ''
  const titleEn = typeof (raw?.titleEn ?? raw?.title_en) === 'string' ? (raw.titleEn ?? raw.title_en).trim() : ''
  const contentAr = typeof (raw?.contentAr ?? raw?.content_ar) === 'string' ? (raw.contentAr ?? raw.content_ar).trim() : ''
  const contentEn = typeof (raw?.contentEn ?? raw?.content_en) === 'string' ? (raw.contentEn ?? raw.content_en).trim() : ''

  return {
    slug,
    hasAr: Boolean(titleAr && contentAr),
    hasEn: Boolean(titleEn && contentEn),
    updatedAt: toIsoLastModified(
      raw?.updated_at ?? raw?.updatedAt ?? raw?.published_at ?? raw?.publishedAt,
    ),
  }
}

async function fetchBlogsFromApi(baseUrl: string): Promise<BlogSlugEntry[]> {
  const firstRes = await fetch(`${baseUrl}/blogs?limit=100&per_page=100&page=1`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(SITEMAP_FETCH_TIMEOUT_MS),
  })
  if (!firstRes.ok) {
    throw new Error(`Blogs API responded with ${firstRes.status} (${baseUrl})`)
  }

  const firstData = await firstRes.json()
  const rawFirstList: any[] = firstData.data ?? []
  const blogs: BlogSlugEntry[] = rawFirstList
    .map(mapBlogEntry)
    .filter((b): b is BlogSlugEntry => b !== null)
  const lastPage: number = Number(firstData.meta?.last_page) || 1

  if (lastPage > 1) {
    const remainingPages = Array.from({ length: lastPage - 1 }, (_, i) => i + 2)
    const BATCH_SIZE = 3

    for (let i = 0; i < remainingPages.length; i += BATCH_SIZE) {
      const batch = remainingPages.slice(i, i + BATCH_SIZE)
      const batchResults = await Promise.allSettled(
        batch.map(async (page) => {
          const res = await fetch(`${baseUrl}/blogs?limit=100&per_page=100&page=${page}`, {
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(SITEMAP_FETCH_TIMEOUT_MS),
          })
          if (!res.ok) throw new Error(`Blog page ${page} failed with ${res.status}`)
          const json = await res.json()
          return (json.data ?? [])
            .map(mapBlogEntry)
            .filter((b: BlogSlugEntry | null): b is BlogSlugEntry => b !== null)
        }),
      )

      for (const res of batchResults) {
        if (res.status === 'fulfilled') {
          blogs.push(...res.value)
        } else {
          console.warn('[sitemap] Failed fetching blog page:', res.reason)
        }
      }
    }
  }

  return blogs
}

const getCachedBlogSlugs = unstable_cache(
  async (): Promise<BlogSlugEntry[]> => {
    const primaryApi = normalizeApiUrl(process.env.NEXT_PUBLIC_API_BASE_URL)
    try {
      return await fetchBlogsFromApi(primaryApi)
    } catch (primaryErr) {
      if (primaryApi !== FALLBACK_PROD_API) {
        console.warn(`[sitemap] Primary API (${primaryApi}) failed for /blogs. Retrying production API...`, primaryErr)
        return await fetchBlogsFromApi(FALLBACK_PROD_API)
      }
      throw primaryErr
    }
  },
  ['sitemap-blog-slugs-v3'],
  { revalidate: 300 },
)

function buildLocaleAlternates(arUrl?: string, enUrl?: string) {
  const defaultUrl = arUrl ?? enUrl
  if (!defaultUrl) return undefined
  return {
    languages: {
      ...(arUrl ? { 'ar-EG': arUrl } : {}),
      ...(enUrl ? { 'en-EG': enUrl } : {}),
      'x-default': defaultUrl,
    },
  }
}

function getLatestIsoDate(values: Array<string | undefined>): string | undefined {
  let latestMs = -Infinity
  let latestIso: string | undefined
  for (const val of values) {
    const iso = toIsoLastModified(val)
    if (!iso) continue
    const ms = Date.parse(iso)
    if (ms > latestMs) {
      latestMs = ms
      latestIso = iso
    }
  }
  return latestIso
}

// ─── Sitemap ──────────────────────────────────────────────────────────────────

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = []

  // Fetch dynamic sections first so the homepage lastModified reflects latest catalog updates
  const [productsResult, categoriesResult, brandsResult, blogsResult] = await Promise.allSettled([
    getCachedProductSlugs(),
    getCachedCategorySlugs(),
    getCachedBrandSlugs(),
    getCachedBlogSlugs(),
  ])

  const products = productsResult.status === 'fulfilled' ? productsResult.value : []
  if (productsResult.status === 'rejected') {
    console.error('[sitemap] Failed to fetch product slugs:', productsResult.reason)
  }

  const categories = categoriesResult.status === 'fulfilled' ? categoriesResult.value : []
  if (categoriesResult.status === 'rejected') {
    console.error('[sitemap] Failed to fetch category slugs:', categoriesResult.reason)
  }

  const brands = brandsResult.status === 'fulfilled' ? brandsResult.value : []
  if (brandsResult.status === 'rejected') {
    console.error('[sitemap] Failed to fetch brand slugs:', brandsResult.reason)
  }

  const blogs = blogsResult.status === 'fulfilled' ? blogsResult.value : []
  if (blogsResult.status === 'rejected') {
    console.error('[sitemap] Failed to fetch blog slugs:', blogsResult.reason)
  }

  const latestCatalogUpdate = getLatestIsoDate([
    ...products.map((p) => p.updatedAt),
    ...categories.map((c) => c.updatedAt),
    ...brands.map((b) => b.updatedAt),
    ...blogs.map((b) => b.updatedAt),
  ])

  const latestBrandsUpdate = getLatestIsoDate(brands.map((b) => b.updatedAt))

  // 1. Static pages — one entry per locale, each with ar-EG / en-EG / x-default hreflang
  for (const route of staticRoutes) {
    const arUrl = `${BASE_URL}/ar${route.path}`
    const enUrl = `${BASE_URL}/en${route.path}`
    const alternates = buildLocaleAlternates(arUrl, enUrl)
    const lastModified =
      route.path === '' && latestCatalogUpdate
        ? latestCatalogUpdate
        : route.path === '/brands' && latestBrandsUpdate
          ? latestBrandsUpdate
          : route.lastModified

    entries.push({
      url: enUrl,
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates,
    })

    entries.push({
      url: arUrl,
      lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates,
    })
  }

  // 2. Dynamic product pages — stale cache survives an API outage
  for (const product of products) {
    // Skip products that are missing both slugs
    if (!product.slugEn && !product.slugAr) continue

    const modified = toIsoLastModified(product.updatedAt)
    const arUrl = product.slugAr ? `${BASE_URL}/ar/product/${product.slugAr}` : undefined
    const enUrl = product.slugEn ? `${BASE_URL}/en/product/${product.slugEn}` : undefined
    const alternates = buildLocaleAlternates(arUrl, enUrl)

    if (enUrl) {
      entries.push({
        url: enUrl,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'weekly',
        priority: 0.8,
        ...(alternates ? { alternates } : {}),
      })
    }

    if (arUrl) {
      entries.push({
        url: arUrl,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'weekly',
        priority: 0.8,
        ...(alternates ? { alternates } : {}),
      })
    }
  }

  // 3. Category & Brand pages — skip empty (0 products) or non-indexable entries
  const pushCollectionEntries = (
    items: CollectionSlugEntry[],
    segment: 'category' | 'brand',
  ) => {
    for (const item of items) {
      if (!item.isIndexable || item.productsCount <= 0) continue

      const modified = toIsoLastModified(item.updatedAt)
      const arUrl = `${BASE_URL}/ar/${segment}/${item.slug}`
      const enUrl = `${BASE_URL}/en/${segment}/${item.slug}`
      const alternates = buildLocaleAlternates(arUrl, enUrl)

      entries.push({
        url: enUrl,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'weekly',
        priority: 0.8,
        alternates,
      })

      entries.push({
        url: arUrl,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'weekly',
        priority: 0.8,
        alternates,
      })
    }
  }

  pushCollectionEntries(categories, 'category')
  pushCollectionEntries(brands, 'brand')

  // 4. Blog index & published blog article pages
  const latestBlogModified = getLatestIsoDate(blogs.map((b) => b.updatedAt))
  const blogIndexAlternates = buildLocaleAlternates(
    `${BASE_URL}/ar/blog`,
    `${BASE_URL}/en/blog`,
  )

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
  )

  for (const blog of blogs) {
    if (!blog.hasAr && !blog.hasEn) continue

    const modified = toIsoLastModified(blog.updatedAt)
    const arUrl = blog.hasAr ? `${BASE_URL}/ar/blog/${blog.slug}` : undefined
    const enUrl = blog.hasEn ? `${BASE_URL}/en/blog/${blog.slug}` : undefined
    const alternates = buildLocaleAlternates(arUrl, enUrl)

    if (arUrl) {
      entries.push({
        url: arUrl,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'weekly',
        priority: 0.7,
        ...(alternates ? { alternates } : {}),
      })
    }

    if (enUrl) {
      entries.push({
        url: enUrl,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'weekly',
        priority: 0.7,
        ...(alternates ? { alternates } : {}),
      })
    }
  }

  return entries
}
