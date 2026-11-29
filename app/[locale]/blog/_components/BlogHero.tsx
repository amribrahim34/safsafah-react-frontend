import Image from 'next/image';
import Link from 'next/link';
import type { BlogPost } from '@/types/models/blog';
import { BRAND } from '@/content/brand';
import {
  formatBlogDate,
  getPrimaryBlogCategory,
  hasEnglishBlogContent,
  resolveBlogCategoryName,
  resolveBlogExcerpt,
  resolveBlogTitle,
} from '@/lib/blog-utils';

interface BlogHeroProps {
  post: BlogPost;
  locale: string;
  labels: {
    featuredPost: string;
    heroReadMore: string;
    minRead: string;
    byAuthor: string;
  };
}

export default function BlogHero({ post, locale, labels }: BlogHeroProps) {
  const isRTL = locale === 'ar';
  const isEnRoute = locale === 'en';
  const hasEn = hasEnglishBlogContent(post);
  const targetLocale = isEnRoute && !hasEn ? 'ar' : locale;

  const title = resolveBlogTitle(post, targetLocale);
  const excerpt = resolveBlogExcerpt(post, targetLocale, 180);
  const categoryName = resolveBlogCategoryName(getPrimaryBlogCategory(post), targetLocale);
  const publishedIso = post.publishedAt || post.createdAt;
  const publishDate = formatBlogDate(publishedIso, locale);

  return (
    <section
      aria-label={labels.featuredPost}
      className="relative w-full h-[440px] md:h-[520px] overflow-hidden bg-neutral-900"
    >
      {post.featuredImageUrl ? (
        <Image
          src={post.featuredImageUrl}
          alt={title}
          width={1200}
          height={630}
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="absolute inset-0 w-full h-full object-cover opacity-65"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-brand-dark to-brand" />
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-end max-w-7xl mx-auto px-6 pb-12 md:pb-16">
        <span
          className="inline-block self-start mb-4 px-3 py-1 text-xs font-semibold uppercase tracking-widest rounded-full text-white"
          style={{ backgroundColor: BRAND.primary }}
        >
          {post.featured ? labels.featuredPost : categoryName || labels.featuredPost}
        </span>

        <h2 className="text-white text-2xl md:text-4xl font-semibold leading-snug max-w-2xl mb-4 line-clamp-3">
          {title}
        </h2>

        {excerpt && (
          <p className="text-white/85 text-sm md:text-base max-w-xl mb-5 line-clamp-2 hidden md:block">
            {excerpt}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-5">
          <Link
            href={`/${targetLocale}/blog/${post.slug}`}
            hrefLang={isEnRoute && !hasEn ? 'ar' : undefined}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white transition-all hover:opacity-90 hover:scale-[1.02]"
            style={{ backgroundColor: BRAND.primary }}
          >
            {labels.heroReadMore}
            <span className={isRTL ? 'rotate-180' : ''} aria-hidden="true">→</span>
          </Link>

          <span className="text-white/85 text-sm">
            {labels.byAuthor} {post.authorName}
          </span>

          {publishDate && (
            <time dateTime={publishedIso} className="text-white/75 text-sm">
              {publishDate}
            </time>
          )}

          {post.readTime > 0 && (
            <span className="text-white/75 text-sm">
              {post.readTime} {labels.minRead}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
