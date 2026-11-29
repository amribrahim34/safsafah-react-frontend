import { unstable_cache } from 'next/cache'
import type { MetadataRoute } from 'next'

export const revalidate = 300

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com'
const FALLBACK_PROD_API = 'https://api.safsafah.com/api'

function normalizeApiUrl(rawUrl?: string): string {
  if (!rawUrl || !rawUrl.trim()) return FALLBACK_PROD_API
  return rawUrl.trim().replace(/\/api\/v1\/?$/, '/api').replace(/\/+$/, '')
}

// ─── Static routes ────────────────────────────────────────────────────────────
// Use real last-modified dates — not new Date() — so Google doesn't think
// these pages change on every crawl.

const staticRoutes: {
  path: string
  lastModified: string
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
  priority: number
}[] = [
  { path: '', lastModified: '2025-01-01', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/brands', lastModified: '2026-11-29', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/landing/beauty-of-joseon-relief-sun-aqua-fresh', lastModified: '2026-11-25', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/dr-althea-345-relief-cream', lastModified: '2026-11-25', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/cicaplast-baume-b5', lastModified: '2026-11-25', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/vichy-normaderm', lastModified: '2026-11-25', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/landing/tetra-glow', lastModified: '2026-11-25', changeFrequency: 'weekly', priority: 0.9 },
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
    updatedAt: p?.updatedAt || p?.updated_at || undefined,
  }
}

// ─── API Product Fetcher ───────────────────────────────────────────────────────

async function fetchProductsFromApi(baseUrl: string): Promise<ProductSlug[]> {
  // Use limit=100 and per_page=100 so Laravel accepts the batch size
  const firstRes = await fetch(`${baseUrl}/products?limit=100&per_page=100&page=1`, {
    headers: { Accept: 'application/json' },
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
  ['sitemap-products-slugs-v2'], // cache key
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
    updatedAt: item?.updatedAt || item?.updated_at || undefined,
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
  ['sitemap-category-slugs-v1'],
  { revalidate: 3600 },
)

const getCachedBrandSlugs = unstable_cache(
  () =>
    fetchCollectionWithFallback('/brands', (items) =>
      items.map(mapCollectionEntry).filter((b): b is CollectionSlugEntry => b !== null),
    ),
  ['sitemap-brand-slugs-v1'],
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
    updatedAt: raw?.updatedAt || raw?.updated_at || raw?.publishedAt || raw?.published_at || undefined,
  }
}

async function fetchBlogsFromApi(baseUrl: string): Promise<BlogSlugEntry[]> {
  const firstRes = await fetch(`${baseUrl}/blogs?limit=100&per_page=100&page=1`, {
    headers: { Accept: 'application/json' },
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
  ['sitemap-blog-slugs-v2'],
  { revalidate: 300 },
)

// ─── Sitemap ──────────────────────────────────────────────────────────────────

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = []

  // 1. Static pages — one entry per locale, each with hreflang alternates
  //    Both EN and AR are listed explicitly so Google indexes both as first-class pages.
  for (const route of staticRoutes) {
    const alternates = {
      languages: {
        en: `${BASE_URL}/en${route.path}`,
        ar: `${BASE_URL}/ar${route.path}`,
      },
    }

    // English entry
    entries.push({
      url: `${BASE_URL}/en${route.path}`,
      lastModified: route.lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates,
    })

    // Arabic entry
    entries.push({
      url: `${BASE_URL}/ar${route.path}`,
      lastModified: route.lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      alternates,
    })
  }

  // 2. Dynamic product pages — stale cache survives an API outage
  let products: ProductSlug[] = []
  try {
    products = await getCachedProductSlugs()
  } catch (err) {
    // Log so we can monitor API health; sitemap still returns static entries
    console.error('[sitemap] Failed to fetch product slugs:', err)
  }

  for (const product of products) {
    // Skip products that are missing both slugs
    if (!product.slugEn && !product.slugAr) continue

    const modified = product.updatedAt ? new Date(product.updatedAt) : new Date('2025-01-01')

    // Use the EN URL as the canonical; AR as the alternate (and vice-versa)
    if (product.slugEn) {
      entries.push({
        url: `${BASE_URL}/en/product/${product.slugEn}`,
        lastModified: modified,
        changeFrequency: 'weekly',
        priority: 0.8,
        alternates: {
          languages: {
            en: `${BASE_URL}/en/product/${product.slugEn}`,
            ...(product.slugAr && { ar: `${BASE_URL}/ar/product/${product.slugAr}` }),
          },
        },
      })
    }

    if (product.slugAr) {
      entries.push({
        url: `${BASE_URL}/ar/product/${product.slugAr}`,
        lastModified: modified,
        changeFrequency: 'weekly',
        priority: 0.8,
        alternates: {
          languages: {
            ar: `${BASE_URL}/ar/product/${product.slugAr}`,
            ...(product.slugEn && { en: `${BASE_URL}/en/product/${product.slugEn}` }),
          },
        },
      })
    }
  }

  // 3. Category & Brand pages — skip empty (0 products) or non-indexable entries
  let categories: CollectionSlugEntry[] = []
  let brands: CollectionSlugEntry[] = []
  try {
    ;[categories, brands] = await Promise.all([
      getCachedCategorySlugs(),
      getCachedBrandSlugs(),
    ])
  } catch (err) {
    console.error('[sitemap] Failed to fetch category/brand slugs:', err)
  }

  const pushCollectionEntries = (
    items: CollectionSlugEntry[],
    segment: 'category' | 'brand',
  ) => {
    for (const item of items) {
      if (!item.isIndexable || item.productsCount <= 0) continue

      const modified = item.updatedAt ? new Date(item.updatedAt) : new Date('2025-01-01')
      const alternates = {
        languages: {
          en: `${BASE_URL}/en/${segment}/${item.slug}`,
          ar: `${BASE_URL}/ar/${segment}/${item.slug}`,
        },
      }

      entries.push({
        url: `${BASE_URL}/en/${segment}/${item.slug}`,
        lastModified: modified,
        changeFrequency: 'weekly',
        priority: 0.8,
        alternates,
      })

      entries.push({
        url: `${BASE_URL}/ar/${segment}/${item.slug}`,
        lastModified: modified,
        changeFrequency: 'weekly',
        priority: 0.8,
        alternates,
      })
    }
  }

  pushCollectionEntries(categories, 'category')
  pushCollectionEntries(brands, 'brand')

  // 4. Blog index & published blog article pages
  let blogs: BlogSlugEntry[] = []
  try {
    blogs = await getCachedBlogSlugs()
  } catch (err) {
    console.error('[sitemap] Failed to fetch blog slugs:', err)
  }

  const parseValidDate = (value?: string): Date => {
    if (!value) return new Date('2026-11-29')
    const parsed = new Date(value)
    return Number.isNaN(parsed.getTime()) ? new Date('2026-11-29') : parsed
  }

  const latestBlogModified = blogs.reduce<Date>(
    (latest, b) => {
      const candidate = parseValidDate(b.updatedAt)
      return candidate.getTime() > latest.getTime() ? candidate : latest
    },
    parseValidDate(blogs[0]?.updatedAt),
  )

  const blogIndexAlternates = {
    languages: {
      en: `${BASE_URL}/en/blog`,
      ar: `${BASE_URL}/ar/blog`,
    },
  }

  entries.push(
    {
      url: `${BASE_URL}/en/blog`,
      lastModified: latestBlogModified,
      changeFrequency: 'daily',
      priority: 0.8,
      alternates: blogIndexAlternates,
    },
    {
      url: `${BASE_URL}/ar/blog`,
      lastModified: latestBlogModified,
      changeFrequency: 'daily',
      priority: 0.8,
      alternates: blogIndexAlternates,
    },
  )

  for (const blog of blogs) {
    if (!blog.hasAr && !blog.hasEn) continue

    const modified = parseValidDate(blog.updatedAt)
    const bothExist = blog.hasAr && blog.hasEn
    const alternates = bothExist
      ? {
          languages: {
            ar: `${BASE_URL}/ar/blog/${blog.slug}`,
            en: `${BASE_URL}/en/blog/${blog.slug}`,
          },
        }
      : undefined

    if (blog.hasAr) {
      entries.push({
        url: `${BASE_URL}/ar/blog/${blog.slug}`,
        lastModified: modified,
        changeFrequency: 'weekly',
        priority: 0.7,
        ...(alternates ? { alternates } : {}),
      })
    }

    if (blog.hasEn) {
      entries.push({
        url: `${BASE_URL}/en/blog/${blog.slug}`,
        lastModified: modified,
        changeFrequency: 'weekly',
        priority: 0.7,
        ...(alternates ? { alternates } : {}),
      })
    }
  }

  return entries
}
