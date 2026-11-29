export interface BlogCategory {
  id: number;
  nameAr: string;
  nameEn: string;
  slug: string;
  postCount?: number;
}

export interface BlogPost {
  id: number;
  slug: string;
  titleAr: string;
  titleEn: string;
  contentAr: string;
  contentEn: string;
  seoTitle?: string | null;
  metaDescription?: string | null;
  authorName: string;
  featuredImageUrl?: string | null;
  ogImageUrl?: string | null;
  /** Backwards-compatible alias resolved to featuredImageUrl. */
  image?: string | null;
  readTime: number;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
  categories: BlogCategory[];
  tags?: string[];
  /** Optional legacy fields if returned by older endpoints. */
  excerptAr?: string | null;
  excerptEn?: string | null;
  featured?: boolean;
}

export interface BlogFilters {
  search?: string;
  categoryId?: number;
  categorySlug?: string;
  page?: number;
  limit?: number;
}

export interface BlogListResult {
  posts: BlogPost[];
  total: number;
  currentPage: number;
  lastPage: number;
  perPage: number;
  hasMore: boolean;
}
