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

interface BlogCardProps {
  post: BlogPost;
  locale: string;
  labels: {
    minRead: string;
    arabicOnlyBadge: string;
  };
}

export default function BlogCard({ post, locale, labels }: BlogCardProps) {
  const isEnRoute = locale === 'en';
  const hasEn = hasEnglishBlogContent(post);
  const targetLocale = isEnRoute && !hasEn ? 'ar' : locale;
  const contentLocale = targetLocale;

  const title = resolveBlogTitle(post, contentLocale);
  const excerpt = resolveBlogExcerpt(post, contentLocale, 140);
  const categoryName = resolveBlogCategoryName(getPrimaryBlogCategory(post), contentLocale);
  const publishedIso = post.publishedAt || post.createdAt;
  const publishDate = formatBlogDate(publishedIso, locale, true);

  return (
    <article className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 hover:scale-[1.01]">
      <Link
        href={`/${targetLocale}/blog/${post.slug}`}
        hrefLang={isEnRoute && !hasEn ? 'ar' : undefined}
        className="block h-full"
      >
        {/* Image with explicit dimensions and lazy-loading */}
        <div className="relative aspect-[16/9] overflow-hidden bg-neutral-100">
          {post.featuredImageUrl ? (
            <Image
              src={post.featuredImageUrl}
              alt={title}
              width={640}
              height={360}
              loading="lazy"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div
              className="w-full h-full"
              style={{
                background: `linear-gradient(135deg, ${BRAND.primary}22, ${BRAND.light}44)`,
              }}
            />
          )}

          {categoryName && (
            <span
              className="absolute bottom-3 start-3 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-white rounded-full"
              style={{ backgroundColor: BRAND.primary }}
            >
              {categoryName}
            </span>
          )}

          {isEnRoute && !hasEn && (
            <span className="absolute top-3 end-3 px-2 py-0.5 text-[10px] font-semibold rounded-full bg-black/70 text-white">
              {labels.arabicOnlyBadge}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="p-5">
          <h3 className="text-base font-semibold text-brand-charcoal leading-snug line-clamp-2 mb-2 group-hover:text-brand transition-colors">
            {title}
          </h3>

          {excerpt && (
            <p className="text-sm text-neutral-500 line-clamp-2 mb-4 leading-relaxed">
              {excerpt}
            </p>
          )}

          {/* Footer: author, publish date, read time */}
          <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 pt-3 border-t border-neutral-100">
            <span className="truncate">{post.authorName}</span>
            <div className="flex items-center gap-2 shrink-0">
              {publishDate && (
                <time dateTime={publishedIso}>{publishDate}</time>
              )}
              {post.readTime > 0 && (
                <>
                  <span aria-hidden="true">•</span>
                  <span className="flex items-center gap-1">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    {post.readTime} {labels.minRead}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
