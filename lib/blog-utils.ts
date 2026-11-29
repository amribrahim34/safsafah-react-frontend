import type { BlogCategory, BlogPost } from '@/types/models/blog';

export const DEFAULT_SITE_URL = 'https://safsafah.com';

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || DEFAULT_SITE_URL;
}

export function stripBlogHtml(raw?: string | null): string {
  if (!raw) return '';
  return raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function truncateAtWord(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.5 ? sliced.slice(0, lastSpace) : sliced).trim();
}

function estimateReadTime(html: string): number {
  const words = stripBlogHtml(html).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 150));
}

export function normalizeBlogCategory(raw: any): BlogCategory {
  return {
    id: Number(raw?.id ?? 0),
    nameAr: String(raw?.nameAr ?? raw?.name_ar ?? ''),
    nameEn: String(raw?.nameEn ?? raw?.name_en ?? ''),
    slug: String(raw?.slug ?? ''),
    ...(raw?.postCount != null || raw?.post_count != null
      ? { postCount: Number(raw.postCount ?? raw.post_count) }
      : {}),
  };
}

export function normalizeBlogPost(raw: any): BlogPost {
  const rawCategories = Array.isArray(raw?.categories)
    ? raw.categories
    : raw?.category
      ? [raw.category]
      : [];

  const titleAr = typeof (raw?.titleAr ?? raw?.title_ar) === 'string'
    ? (raw.titleAr ?? raw.title_ar).trim()
    : '';
  const titleEn = typeof (raw?.titleEn ?? raw?.title_en) === 'string'
    ? (raw.titleEn ?? raw.title_en).trim()
    : '';
  const contentAr = typeof (raw?.contentAr ?? raw?.content_ar) === 'string'
    ? (raw.contentAr ?? raw.content_ar)
    : '';
  const contentEn = typeof (raw?.contentEn ?? raw?.content_en) === 'string'
    ? (raw.contentEn ?? raw.content_en)
    : '';

  const featuredImageUrl =
    raw?.featuredImageUrl ?? raw?.featured_image_url ?? raw?.image ?? null;
  const ogImageUrl =
    raw?.ogImageUrl ?? raw?.og_image_url ?? featuredImageUrl ?? null;

  const createdAt = String(raw?.createdAt ?? raw?.created_at ?? raw?.publishedAt ?? raw?.published_at ?? '');
  const publishedAt = String(raw?.publishedAt ?? raw?.published_at ?? createdAt ?? '');
  const updatedAt = String(raw?.updatedAt ?? raw?.updated_at ?? publishedAt ?? createdAt ?? '');

  const estimatedReadTime = estimateReadTime(contentAr || contentEn);
  const rawReadTime = Number(raw?.readTime ?? raw?.read_time);
  const readTime =
    Number.isFinite(rawReadTime) &&
    (rawReadTime > 1 || (rawReadTime === 1 && estimatedReadTime <= 1))
      ? rawReadTime
      : estimatedReadTime;

  const rawTags = Array.isArray(raw?.tags) ? raw.tags : [];
  const tags: string[] = rawTags
    .map((tag: any) => {
      if (typeof tag === 'string') return tag.trim();
      if (tag && typeof tag === 'object') {
        return String(tag.name ?? tag.nameEn ?? tag.nameAr ?? tag.slug ?? '').trim();
      }
      return '';
    })
    .filter(Boolean);

  const authorRaw = raw?.authorName ?? raw?.author_name;
  const authorName =
    typeof authorRaw === 'string' && authorRaw.trim() ? authorRaw.trim() : 'Safsafah';

  const rawSeoTitle = raw?.seoTitle ?? raw?.seo_title;
  const rawMetaDescription = raw?.metaDescription ?? raw?.meta_description;

  return {
    id: Number(raw?.id ?? 0),
    slug: String(raw?.slug ?? raw?.id ?? '').trim(),
    titleAr,
    titleEn,
    contentAr,
    contentEn,
    seoTitle: typeof rawSeoTitle === 'string' && rawSeoTitle.trim() ? rawSeoTitle.trim() : null,
    metaDescription:
      typeof rawMetaDescription === 'string' && rawMetaDescription.trim()
        ? rawMetaDescription.trim()
        : null,
    authorName,
    featuredImageUrl:
      typeof featuredImageUrl === 'string' && featuredImageUrl.trim()
        ? featuredImageUrl.trim()
        : null,
    ogImageUrl:
      typeof ogImageUrl === 'string' && ogImageUrl.trim() ? ogImageUrl.trim() : null,
    image:
      typeof featuredImageUrl === 'string' && featuredImageUrl.trim()
        ? featuredImageUrl.trim()
        : null,
    readTime,
    publishedAt,
    createdAt,
    updatedAt,
    categories: rawCategories.map(normalizeBlogCategory).filter((c: BlogCategory) => c.id > 0 || c.slug),
    ...(tags.length > 0 ? { tags } : {}),
    excerptAr: raw?.excerptAr ?? raw?.excerpt_ar ?? null,
    excerptEn: raw?.excerptEn ?? raw?.excerpt_en ?? null,
    featured: Boolean(raw?.featured),
  };
}

export function sortBlogPostsNewestFirst(posts: BlogPost[]): BlogPost[] {
  return [...posts].sort((a, b) => {
    const timeA = Date.parse(a.publishedAt || a.createdAt || '') || 0;
    const timeB = Date.parse(b.publishedAt || b.createdAt || '') || 0;
    if (timeB !== timeA) return timeB - timeA;
    return b.id - a.id;
  });
}

export function hasArabicBlogContent(post: BlogPost): boolean {
  return Boolean(post.titleAr?.trim() && post.contentAr?.trim());
}

export function hasEnglishBlogContent(post: BlogPost): boolean {
  return Boolean(post.titleEn?.trim() && post.contentEn?.trim());
}

export function hasBlogLocaleContent(post: BlogPost, locale: string): boolean {
  return locale === 'en' ? hasEnglishBlogContent(post) : hasArabicBlogContent(post);
}

export function resolveBlogTitle(post: BlogPost, locale: string): string {
  const isAr = locale !== 'en';
  return (isAr ? post.titleAr : post.titleEn)?.trim() || post.titleAr || post.titleEn || '';
}

export function resolveBlogHtml(post: BlogPost, locale: string): string {
  const isAr = locale !== 'en';
  return (isAr ? post.contentAr : post.contentEn) || post.contentAr || post.contentEn || '';
}

export function resolveBlogExcerpt(post: BlogPost, locale: string, maxLen = 160): string {
  const isAr = locale !== 'en';
  const rawExcerpt = stripBlogHtml(isAr ? post.excerptAr : post.excerptEn);
  if (rawExcerpt) return truncateAtWord(rawExcerpt, maxLen);

  const meta = stripBlogHtml(post.metaDescription);
  if (meta) return truncateAtWord(meta, maxLen);

  const bodyText = stripBlogHtml(resolveBlogHtml(post, locale));
  return truncateAtWord(bodyText, maxLen);
}

export function resolveBlogMetaDescription(post: BlogPost, locale: string): string {
  const explicitMeta = stripBlogHtml(post.metaDescription);
  if (explicitMeta) return explicitMeta;
  return resolveBlogExcerpt(post, locale, 155);
}

export function resolveBlogSeoTitle(post: BlogPost, locale: string): {
  rawTitle: string;
  hasCustomSeoTitle: boolean;
} {
  const seoTitle = post.seoTitle?.trim();
  if (seoTitle) {
    return { rawTitle: seoTitle, hasCustomSeoTitle: true };
  }
  return { rawTitle: resolveBlogTitle(post, locale), hasCustomSeoTitle: false };
}

export function getPrimaryBlogCategory(post: BlogPost): BlogCategory | null {
  return post.categories?.[0] ?? null;
}

export function resolveBlogCategoryName(
  category: BlogCategory | null | undefined,
  locale: string,
): string {
  if (!category) return '';
  return (locale !== 'en' ? category.nameAr : category.nameEn)?.trim() || category.nameAr || category.nameEn || '';
}

export function resolveAbsoluteMediaUrl(
  rawUrl?: string | null,
  siteUrl = getSiteUrl(),
): string {
  const fallback = `${siteUrl}/safsafah-logo1.png`;
  if (!rawUrl || !rawUrl.trim()) return fallback;
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${siteUrl}${trimmed}`;
  return `${siteUrl}/${trimmed}`;
}

export function formatBlogDate(dateStr: string, locale: string, short = false): string {
  if (!dateStr) return '';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    year: short ? undefined : 'numeric',
    month: short ? 'short' : 'long',
    day: 'numeric',
  }).format(parsed);
}
