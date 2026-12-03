import { cache } from 'react';
import { env } from '@/config';
import {
  getSiteUrl,
  hasBlogLocaleContent,
  normalizeBlogCategory,
  normalizeBlogPost,
  resolveBlogHtml,
  sortBlogPostsNewestFirst,
} from '@/lib/blog-utils';
import type { CategorySeoItem, BrandSeoItem } from '@/types/api/collection.types';
import type { BlogCategory, BlogFilters, BlogListResult, BlogPost } from '@/types/models/blog';
import type { Product } from '@/types/models/product';
import {
  collectDescendantIdsFromTree,
  getAllBrandsServer,
  getCategoriesTreeServer,
  type FetchDetailResult,
} from './collections';

export const BLOG_PAGE_SIZE = 12;

export const getBlogPostBySlugServer = cache(
  async (slug: string): Promise<FetchDetailResult<BlogPost>> => {
    try {
      let decodedSlug = slug;
      try {
        decodedSlug = decodeURIComponent(slug);
      } catch {
        decodedSlug = slug;
      }

      const res = await fetch(
        `${env.NEXT_PUBLIC_API_BASE_URL}/blogs/${encodeURIComponent(decodedSlug)}`,
        {
          cache: 'no-store',
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT),
        },
      );

      if (res.status === 404) {
        return { status: 'not_found' };
      }
      if (!res.ok) {
        return { status: 'error' };
      }

      const json = await res.json();
      const raw = json?.data ?? json;
      if (!raw || typeof raw !== 'object') {
        return { status: 'not_found' };
      }

      return { status: 'ok', data: normalizeBlogPost(raw) };
    } catch {
      return { status: 'error' };
    }
  },
);

export const getBlogPostsServer = cache(
  async (
    page = 1,
    limit = BLOG_PAGE_SIZE,
    search = '',
    categorySlug = '',
    categoryId?: number,
  ): Promise<FetchDetailResult<BlogListResult>> => {
    try {
      const params = new URLSearchParams();
      params.set('page', String(Math.max(1, page)));
      params.set('limit', String(limit));
      if (search.trim()) params.set('search', search.trim());
      if (categoryId && Number.isFinite(categoryId)) {
        params.set('category_id', String(categoryId));
      } else if (categorySlug.trim()) {
        params.set('category', categorySlug.trim());
      }

      const res = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}/blogs?${params.toString()}`, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT),
      });

      if (!res.ok) {
        return { status: 'error' };
      }

      const json = await res.json();
      const rawList = Array.isArray(json?.data) ? json.data : [];
      const posts = sortBlogPostsNewestFirst(rawList.map(normalizeBlogPost));
      const total = Number(json?.meta?.total ?? posts.length);
      const currentPage = Number(json?.meta?.current_page ?? page);
      const perPage = Number(json?.meta?.per_page ?? limit);
      const lastPage = Math.max(
        1,
        Number(json?.meta?.last_page ?? Math.ceil(total / Math.max(1, perPage))),
      );

      return {
        status: 'ok',
        data: {
          posts,
          total,
          currentPage,
          lastPage,
          perPage,
          hasMore: currentPage < lastPage,
        },
      };
    } catch {
      return { status: 'error' };
    }
  },
);

export async function getBlogPostsWithFiltersServer(
  filters: BlogFilters = {},
): Promise<FetchDetailResult<BlogListResult>> {
  return getBlogPostsServer(
    filters.page ?? 1,
    filters.limit ?? BLOG_PAGE_SIZE,
    filters.search ?? '',
    filters.categorySlug ?? '',
    filters.categoryId,
  );
}

export const getBlogCategoriesServer = cache(async (): Promise<BlogCategory[]> => {
  try {
    const res = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}/blog-categories`, {
      next: { revalidate: 300, tags: ['blog-categories'] },
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT),
    });
    if (!res.ok) return [];

    const json = await res.json();
    const rawList = Array.isArray(json) ? json : (json?.data ?? []);
    if (!Array.isArray(rawList)) return [];

    return rawList.map(normalizeBlogCategory).filter((c) => c.id > 0);
  } catch {
    return [];
  }
});

export const getRelatedBlogPostsServer = cache(
  async (post: BlogPost, locale: string, limit = 3): Promise<BlogPost[]> => {
    const primaryCatId = post.categories?.[0]?.id;
    const collected: BlogPost[] = [];
    const seenIds = new Set<number>([post.id]);

    const pushMatches = (candidates: BlogPost[]) => {
      for (const candidate of candidates) {
        if (seenIds.has(candidate.id) || candidate.slug === post.slug) continue;
        if (!hasBlogLocaleContent(candidate, locale)) continue;
        seenIds.add(candidate.id);
        collected.push(candidate);
        if (collected.length >= limit) break;
      }
    };

    if (primaryCatId) {
      const catRes = await getBlogPostsServer(1, limit + 4, '', '', primaryCatId);
      if (catRes.status === 'ok') {
        pushMatches(catRes.data.posts);
      }
    }

    if (collected.length < limit) {
      const latestRes = await getBlogPostsServer(1, limit + 6);
      if (latestRes.status === 'ok') {
        pushMatches(latestRes.data.posts);
      }
    }

    return collected.slice(0, limit);
  },
);

const SEARCH_STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'your', 'how', 'what', 'why', 'when', 'which',
  'best', 'top', 'guide', 'tips', 'types', 'choose', 'right', 'skin', 'care',
  'من', 'في', 'على', 'إلى', 'عن', 'مع', 'أو', 'و', 'ما', 'هي', 'هو',
  'أنواع', 'إزاي', 'ازاي', 'كيف', 'تختاري', 'اختاري', 'المناسب', 'لبشرتك', 'البشرة', 'أفضل', 'دليل',
]);

function extractInternalPath(rawHref: string, siteUrl: string): string | null {
  const trimmed = rawHref.trim();
  if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) return null;
  if (trimmed.startsWith('/')) {
    return trimmed.split(/[?#]/)[0] || null;
  }

  try {
    const parsed = new URL(trimmed);
    const linkHost = parsed.hostname.replace(/^www\./i, '').toLowerCase();
    const siteHost = new URL(siteUrl).hostname.replace(/^www\./i, '').toLowerCase();
    if (
      linkHost === siteHost ||
      linkHost === 'safsafah.com' ||
      linkHost === 'localhost' ||
      linkHost === '127.0.0.1'
    ) {
      return parsed.pathname;
    }
    return null;
  } catch {
    return null;
  }
}

function extractEntitySlugsFromHtml(
  htmlList: string[],
  segment: 'product' | 'category' | 'brand',
  siteUrl: string,
): string[] {
  const slugs: string[] = [];
  const seen = new Set<string>();
  const pathPattern = new RegExp(`^(?:/(?:ar|en))?/${segment}/([^/]+)/?$`, 'i');
  const hrefPattern = /<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;

  for (const html of htmlList) {
    if (!html) continue;
    hrefPattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = hrefPattern.exec(html)) !== null) {
      const rawHref = match[1] ?? match[2] ?? match[3] ?? '';
      const pathname = extractInternalPath(rawHref, siteUrl);
      if (!pathname) continue;

      const segmentMatch = pathname.match(pathPattern);
      if (!segmentMatch) continue;

      let decoded = segmentMatch[1];
      try {
        decoded = decodeURIComponent(decoded);
      } catch {
        // Keep raw slug if URI decoding fails
      }
      const clean = decoded.trim();
      if (!clean || seen.has(clean)) continue;
      seen.add(clean);
      slugs.push(clean);
    }
  }

  return slugs;
}

function normalizeMatchTerm(value: string): string {
  return value.toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function flattenCategoryTree(nodes: CategorySeoItem[]): CategorySeoItem[] {
  const flat: CategorySeoItem[] = [];
  const walk = (list: CategorySeoItem[]) => {
    for (const node of list) {
      flat.push(node);
      if (node.children?.length) {
        walk(node.children);
      }
    }
  };
  walk(nodes);
  return flat;
}

function matchStoreCategoryIds(
  post: BlogPost,
  linkedCategorySlugs: string[],
  tree: CategorySeoItem[],
): number[] {
  const flat = flattenCategoryTree(tree);
  if (flat.length === 0) return [];

  const matchedRootIds = new Set<number>();
  const targetSlugs = new Set<string>(
    [
      ...linkedCategorySlugs,
      ...post.categories.map((c) => c.slug),
      ...(post.tags ?? []),
    ]
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );

  for (const cat of flat) {
    const slug = cat.slug?.trim().toLowerCase();
    if (slug && targetSlugs.has(slug)) {
      matchedRootIds.add(cat.id);
    }
  }

  if (matchedRootIds.size === 0) {
    const terms = [
      ...post.categories.flatMap((c) => [c.nameEn, c.nameAr, c.slug]),
      ...(post.tags ?? []),
    ]
      .map(normalizeMatchTerm)
      .filter((t) => t.length >= 3);

    for (const cat of flat) {
      const catNames = [cat.nameEn, cat.nameAr, cat.slug]
        .filter((v): v is string => Boolean(v))
        .map(normalizeMatchTerm);
      if (
        terms.some((term) =>
          catNames.some((name) => name === term || name.includes(term) || term.includes(name)),
        )
      ) {
        matchedRootIds.add(cat.id);
      }
    }
  }

  const expandedIds = new Set<number>();
  for (const id of matchedRootIds) {
    for (const descendantId of collectDescendantIdsFromTree(tree, id)) {
      expandedIds.add(descendantId);
    }
  }
  return Array.from(expandedIds);
}

function matchStoreBrandIds(
  post: BlogPost,
  linkedBrandSlugs: string[],
  brands: BrandSeoItem[],
): number[] {
  if (brands.length === 0) return [];
  const slugSet = new Set(linkedBrandSlugs.map((s) => s.trim().toLowerCase()).filter(Boolean));
  const tagTerms = (post.tags ?? []).map(normalizeMatchTerm).filter((t) => t.length >= 3);

  const ids = new Set<number>();
  for (const brand of brands) {
    const brandSlug = brand.slug?.trim().toLowerCase();
    if (brandSlug && slugSet.has(brandSlug)) {
      ids.add(brand.id);
      continue;
    }
    const brandNames = [brand.nameEn, brand.nameAr, brand.slug]
      .filter((v): v is string => Boolean(v))
      .map(normalizeMatchTerm);
    if (tagTerms.some((term) => brandNames.some((name) => name === term))) {
      ids.add(brand.id);
    }
  }
  return Array.from(ids);
}

function buildSearchTerms(post: BlogPost, locale: string): string[] {
  const candidates: string[] = [
    ...(post.tags ?? []),
    ...post.categories.flatMap((c) =>
      locale === 'en' ? [c.nameEn, c.nameAr] : [c.nameAr, c.nameEn],
    ),
  ];

  const primaryTitle = locale === 'en' ? post.titleEn || post.titleAr : post.titleAr || post.titleEn;
  const titleWords = (primaryTitle || '')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3 && !SEARCH_STOP_WORDS.has(w.toLowerCase()));
  candidates.push(...titleWords);

  const unique: string[] = [];
  const seen = new Set<string>();
  for (const term of candidates) {
    const clean = term.trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    unique.push(clean);
    if (unique.length >= 4) break;
  }
  return unique;
}

async function fetchProductBySlugServer(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(
      `${env.NEXT_PUBLIC_API_BASE_URL}/products/${encodeURIComponent(slug)}`,
      {
        next: { revalidate: 3600 },
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT),
      },
    );
    if (!res.ok) return null;
    const json = await res.json();
    const product = (json?.data ?? json) as Product | null;
    return product && typeof product.id === 'number' ? product : null;
  } catch {
    return null;
  }
}

async function fetchProductsQueryServer(params: URLSearchParams): Promise<Product[]> {
  try {
    const res = await fetch(
      `${env.NEXT_PUBLIC_API_BASE_URL}/products?${params.toString()}`,
      {
        next: { revalidate: 3600 },
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(env.NEXT_PUBLIC_API_TIMEOUT),
      },
    );
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? (json.data as Product[]) : [];
  } catch {
    return [];
  }
}

export const getRecommendedBlogProductsServer = cache(
  async (post?: BlogPost, locale = 'ar', limit = 4): Promise<Product[]> => {
    const collected: Product[] = [];
    const seenIds = new Set<number>();

    const pushProducts = (items: Product[]) => {
      for (const item of items) {
        if (!item || typeof item.id !== 'number' || seenIds.has(item.id)) continue;
        seenIds.add(item.id);
        collected.push(item);
        if (collected.length >= limit) break;
      }
    };

    if (post) {
      const siteUrl = getSiteUrl();
      const htmlSources = Array.from(
        new Set([resolveBlogHtml(post, locale), post.contentAr, post.contentEn].filter(Boolean)),
      );

      // 1. Prioritize products explicitly linked inside the article body
      const productSlugs = extractEntitySlugsFromHtml(htmlSources, 'product', siteUrl);
      if (productSlugs.length > 0) {
        const candidateSlugs = productSlugs.slice(0, Math.max(limit * 2, 8));
        const fetched = await Promise.all(candidateSlugs.map(fetchProductBySlugServer));
        pushProducts(fetched.filter((p): p is Product => p !== null));
        if (collected.length >= limit) return collected.slice(0, limit);
      }

      // 2. Match article categories, tags, and linked category/brand pages
      const linkedCategorySlugs = extractEntitySlugsFromHtml(htmlSources, 'category', siteUrl);
      const linkedBrandSlugs = extractEntitySlugsFromHtml(htmlSources, 'brand', siteUrl);
      const hasTaxonomySignals =
        post.categories.length > 0 ||
        (post.tags?.length ?? 0) > 0 ||
        linkedCategorySlugs.length > 0 ||
        linkedBrandSlugs.length > 0;

      if (hasTaxonomySignals) {
        const [categoriesTree, allBrands] = await Promise.all([
          getCategoriesTreeServer(),
          linkedBrandSlugs.length > 0 || (post.tags?.length ?? 0) > 0
            ? getAllBrandsServer()
            : Promise.resolve([]),
        ]);

        const categoryIds = matchStoreCategoryIds(post, linkedCategorySlugs, categoriesTree);
        if (categoryIds.length > 0) {
          const params = new URLSearchParams({ limit: String(limit * 2), page: '1' });
          for (const id of categoryIds) params.append('categoryIds[]', String(id));
          pushProducts(await fetchProductsQueryServer(params));
          if (collected.length >= limit) return collected.slice(0, limit);
        }

        const brandIds = matchStoreBrandIds(post, linkedBrandSlugs, allBrands);
        if (brandIds.length > 0) {
          const params = new URLSearchParams({ limit: String(limit * 2), page: '1' });
          for (const id of brandIds) params.append('brandIds[]', String(id));
          pushProducts(await fetchProductsQueryServer(params));
          if (collected.length >= limit) return collected.slice(0, limit);
        }
      }

      // 3. Targeted search from article tags, categories, or title keywords
      const searchTerms = buildSearchTerms(post, locale);
      for (const term of searchTerms) {
        const params = new URLSearchParams({
          searchQuery: term,
          limit: String(limit * 2),
          page: '1',
        });
        pushProducts(await fetchProductsQueryServer(params));
        if (collected.length >= limit) return collected.slice(0, limit);
      }
    }

    // 4. Fill remaining slots with catalog products so the grid stays balanced
    const fallbackParams = new URLSearchParams({ limit: String(limit * 2), page: '1' });
    pushProducts(await fetchProductsQueryServer(fallbackParams));
    return collected.slice(0, limit);
  },
);
