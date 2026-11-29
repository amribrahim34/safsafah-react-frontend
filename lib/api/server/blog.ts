import { cache } from 'react';
import { env } from '@/config';
import {
  hasBlogLocaleContent,
  normalizeBlogCategory,
  normalizeBlogPost,
  sortBlogPostsNewestFirst,
} from '@/lib/blog-utils';
import type { BlogCategory, BlogFilters, BlogListResult, BlogPost } from '@/types/models/blog';
import type { Product } from '@/types/models/product';
import type { FetchDetailResult } from './collections';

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

export const getRecommendedBlogProductsServer = cache(async (limit = 3): Promise<Product[]> => {
  try {
    const res = await fetch(
      `${env.NEXT_PUBLIC_API_BASE_URL}/products?limit=${limit}&page=1`,
      {
        next: { revalidate: 3600 },
        headers: { Accept: 'application/json' },
      },
    );
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? (json.data as Product[]).slice(0, limit) : [];
  } catch {
    return [];
  }
});
