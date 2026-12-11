import { notFound } from 'next/navigation';
import enBlog from '@/locales/en/blog.json';
import arBlog from '@/locales/ar/blog.json';
import {
  BLOG_PAGE_SIZE,
  getBlogCategoriesServer,
  getBlogPostsServer,
  type RawSearchParams,
} from '@/lib/api/server';
import { resolveBlogCategoryName } from '@/lib/blog-utils';

export function makeT(locale: string) {
  const dict = locale === 'ar' ? arBlog : enBlog;
  return (key: string): string => (dict as Record<string, string>)[key] ?? key;
}

function firstParam(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

/** Positive whole number from a query string value, otherwise `undefined`. */
function parsePositiveInt(raw: string | undefined): number | undefined {
  const trimmed = raw?.trim();
  if (!trimmed || !/^[1-9]\d*$/.test(trimmed)) return undefined;
  return Number(trimmed);
}

export interface BlogQuery {
  page: number;
  categorySlug: string;
  categoryId: number | undefined;
  search: string;
}

/** Reads the blog index filters out of the URL, ignoring anything malformed. */
export function parseBlogQuery(sp: RawSearchParams): BlogQuery {
  return {
    page: parsePositiveInt(firstParam(sp.page)) ?? 1,
    categorySlug: firstParam(sp.category)?.trim() || '',
    categoryId: parsePositiveInt(firstParam(sp.category_id)),
    search: firstParam(sp.search)?.trim() || '',
  };
}

export function buildBlogIndexHref(
  locale: string,
  opts: { page?: number; categorySlug?: string; categoryId?: number; search?: string } = {},
): string {
  const params = new URLSearchParams();
  if (opts.categorySlug) {
    params.set('category', opts.categorySlug);
  } else if (opts.categoryId) {
    params.set('category_id', String(opts.categoryId));
  }
  if (opts.search) params.set('search', opts.search);
  if (opts.page && opts.page > 1) params.set('page', String(opts.page));
  const qs = params.toString();
  return `/${locale}/blog${qs ? `?${qs}` : ''}`;
}

/**
 * Fetches one page of posts plus the categories, and turns a bad locale, a missing page or a
 * page past the end into the right 404 or error. Shared by the page and its metadata.
 */
export async function loadBlogIndex(locale: string, query: BlogQuery, failureMessage: string) {
  if (locale !== 'ar' && locale !== 'en') notFound();

  const { page, categorySlug, categoryId, search } = query;
  const [postsResult, categories] = await Promise.all([
    getBlogPostsServer(page, BLOG_PAGE_SIZE, search, categorySlug, categoryId),
    getBlogCategoriesServer(),
  ]);

  if (postsResult.status === 'error') throw new Error(failureMessage);
  if (postsResult.status === 'not_found') notFound();
  if (page > 1 && postsResult.data.total > 0 && page > postsResult.data.lastPage) notFound();

  const activeCategory = categories.find(
    (c) => (categorySlug && c.slug === categorySlug) || (categoryId != null && c.id === categoryId),
  );

  return {
    list: postsResult.data,
    categories,
    activeCategoryName: resolveBlogCategoryName(activeCategory, locale),
  };
}
