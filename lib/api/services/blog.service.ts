import { apiClient } from '@/lib/api/client';
import { normalizeBlogCategory, normalizeBlogPost } from '@/lib/blog-utils';
import type { BlogPost, BlogCategory, BlogFilters, BlogListResult } from '@/types/models/blog';

const LIMIT = 12;

export const blogService = {
  async getBlogPostBySlug(slug: string): Promise<BlogPost> {
    const response = await apiClient.get(`/blogs/${encodeURIComponent(slug)}`);
    return normalizeBlogPost(response.data?.data ?? response.data);
  },

  async getRelatedPosts(categoryId: number, excludeSlug: string, limit = 3): Promise<BlogPost[]> {
    const response = await apiClient.get('/blogs', {
      params: { category_id: categoryId, limit: limit + 2, page: 1 },
    });
    const rawPosts: unknown[] = response.data?.data ?? [];
    return rawPosts
      .map(normalizeBlogPost)
      .filter((p) => p.slug !== excludeSlug)
      .slice(0, limit);
  },

  async getBlogPosts(filters: BlogFilters = {}): Promise<BlogListResult> {
    const params: Record<string, unknown> = {
      page: filters.page ?? 1,
      limit: filters.limit ?? LIMIT,
    };

    if (filters.search) params.search = filters.search;
    if (filters.categoryId) params.category_id = filters.categoryId;
    if (filters.categorySlug) params.category = filters.categorySlug;

    const response = await apiClient.get('/blogs', { params });
    const data = response.data;

    const posts: BlogPost[] = (Array.isArray(data?.data) ? data.data : []).map(normalizeBlogPost);
    const total: number = Number(data?.meta?.total ?? posts.length);
    const currentPage: number = Number(data?.meta?.current_page ?? (filters.page ?? 1));
    const perPage: number = Number(data?.meta?.per_page ?? filters.limit ?? LIMIT);
    const lastPage: number = Math.max(
      1,
      Number(data?.meta?.last_page ?? Math.ceil(total / Math.max(1, perPage))),
    );

    return {
      posts,
      total,
      currentPage,
      lastPage,
      perPage,
      hasMore: currentPage < lastPage,
    };
  },

  async getBlogCategories(): Promise<BlogCategory[]> {
    const response = await apiClient.get('/blog-categories');
    const raw = response.data?.data ?? response.data ?? [];
    return Array.isArray(raw) ? raw.map(normalizeBlogCategory) : [];
  },
};
