import type { BlogCategory, BlogPost } from '@/types/models/blog';
import { field, isRecord, text, textOrNull } from '@/lib/api/raw';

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

export function normalizeBlogCategory(raw: unknown): BlogCategory {
  const postCount = field(raw, 'postCount');
  return {
    id: Number(field(raw, 'id') ?? 0),
    nameAr: text(field(raw, 'nameAr')),
    nameEn: text(field(raw, 'nameEn')),
    slug: text(field(raw, 'slug')),
    ...(postCount != null ? { postCount: Number(postCount) } : {}),
  };
}

/** A tag arrives either as a plain string or as an object with a name or slug. */
function normalizeTag(tag: unknown): string {
  if (typeof tag === 'string') return tag.trim();
  if (isRecord(tag)) {
    return text(tag.name ?? tag.nameEn ?? tag.nameAr ?? tag.slug).trim();
  }
  return '';
}

export function normalizeBlogPost(raw: unknown): BlogPost {
  const rawCategory = field(raw, 'category');
  const rawCategories = Array.isArray(field(raw, 'categories'))
    ? (field(raw, 'categories') as unknown[])
    : rawCategory
      ? [rawCategory]
      : [];

  const titleAr = textOrNull(field(raw, 'titleAr')) ?? '';
  const titleEn = textOrNull(field(raw, 'titleEn')) ?? '';
  // Content keeps its original whitespace; only its type is checked.
  const rawContentAr = field(raw, 'contentAr');
  const rawContentEn = field(raw, 'contentEn');
  const contentAr = typeof rawContentAr === 'string' ? rawContentAr : '';
  const contentEn = typeof rawContentEn === 'string' ? rawContentEn : '';

  const featuredImageUrl = field(raw, 'featuredImageUrl') ?? field(raw, 'image') ?? null;
  const ogImageUrl = field(raw, 'ogImageUrl') ?? featuredImageUrl ?? null;

  const createdAt = text(field(raw, 'createdAt') ?? field(raw, 'publishedAt'));
  const publishedAt = text(field(raw, 'publishedAt') ?? createdAt);
  const updatedAt = text(field(raw, 'updatedAt') ?? publishedAt);

  const estimatedReadTime = estimateReadTime(contentAr || contentEn);
  const rawReadTime = Number(field(raw, 'readTime'));
  const readTime =
    Number.isFinite(rawReadTime) &&
    (rawReadTime > 1 || (rawReadTime === 1 && estimatedReadTime <= 1))
      ? rawReadTime
      : estimatedReadTime;

  const rawTags = field(raw, 'tags');
  const tags: string[] = (Array.isArray(rawTags) ? rawTags : []).map(normalizeTag).filter(Boolean);

  return {
    id: Number(field(raw, 'id') ?? 0),
    slug: text(field(raw, 'slug') ?? field(raw, 'id')).trim(),
    titleAr,
    titleEn,
    contentAr,
    contentEn,
    seoTitle: textOrNull(field(raw, 'seoTitle')),
    metaDescription: textOrNull(field(raw, 'metaDescription')),
    authorName: textOrNull(field(raw, 'authorName')) ?? 'Safsafah',
    featuredImageUrl: textOrNull(featuredImageUrl),
    ogImageUrl: textOrNull(ogImageUrl),
    image: textOrNull(featuredImageUrl),
    readTime,
    publishedAt,
    createdAt,
    updatedAt,
    categories: rawCategories
      .map(normalizeBlogCategory)
      .filter((c: BlogCategory) => c.id > 0 || c.slug),
    ...(tags.length > 0 ? { tags } : {}),
    excerptAr: (field(raw, 'excerptAr') as string | null | undefined) ?? null,
    excerptEn: (field(raw, 'excerptEn') as string | null | undefined) ?? null,
    featured: Boolean(isRecord(raw) && raw.featured),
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
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {
    year: short ? undefined : 'numeric',
    month: short ? 'short' : 'long',
    day: 'numeric',
  }).format(parsed);
}
