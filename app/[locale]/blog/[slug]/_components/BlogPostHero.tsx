import Image from 'next/image';
import Link from 'next/link';
import type { BlogPost } from '@/types/models/blog';
import { BRAND } from '@/content/brand';
import {
  formatBlogDate,
  resolveBlogCategoryName,
  resolveBlogTitle,
} from '@/lib/blog-utils';

interface Props {
  post: BlogPost;
  locale: string;
  t: (key: string) => string;
}

export default function BlogPostHero({ post, locale, t }: Props) {
  const isRTL = locale === 'ar';
  const title = resolveBlogTitle(post, locale);
  const publishedIso = post.publishedAt || post.createdAt;
  const publishDate = formatBlogDate(publishedIso, locale);
  const heroImage = post.featuredImageUrl;

  return (
    <header className="relative w-full h-[420px] sm:h-[520px] lg:h-[600px] overflow-hidden bg-neutral-900">
      {/* Featured image — above the fold, eager with explicit dimensions */}
      {heroImage ? (
        <Image
          src={heroImage}
          alt={title}
          width={1200}
          height={630}
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(135deg, ${BRAND.dark}, ${BRAND.primary})` }}
        />
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />

      {/* Content */}
      <div
        className="absolute inset-0 flex flex-col justify-end"
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-10 sm:pb-14">
          {/* Category badges */}
          {post.categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {post.categories.map((cat) => {
                const catName = resolveBlogCategoryName(cat, locale);
                if (!catName) return null;
                return (
                  <Link
                    key={cat.id}
                    href={`/${locale}/blog?category=${encodeURIComponent(cat.slug)}`}
                    className="inline-block text-white text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full transition-opacity hover:opacity-90"
                    style={{ backgroundColor: BRAND.primary }}
                  >
                    {catName}
                  </Link>
                );
              })}
            </div>
          )}

          {/* Strictly one H1 per article page */}
          <h1 className="text-white text-2xl sm:text-4xl lg:text-5xl font-bold leading-tight max-w-3xl mb-5">
            {title}
          </h1>

          {/* Meta row: author name, publish date, read time */}
          <div className="flex items-center gap-4 text-white/90 text-sm flex-wrap">
            <span className="flex items-center gap-1.5 font-medium">
              <svg className="w-4 h-4 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
              <span>
                {t('byAuthor')} {post.authorName}
              </span>
            </span>

            {publishDate && (
              <>
                <span className="text-white/40" aria-hidden="true">•</span>
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  <time dateTime={publishedIso}>{publishDate}</time>
                </span>
              </>
            )}

            {post.readTime > 0 && (
              <>
                <span className="text-white/40" aria-hidden="true">•</span>
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4 opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  {post.readTime} {t('minRead')}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
