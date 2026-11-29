import Image from 'next/image';
import Link from 'next/link';
import type { BlogPost } from '@/types/models/blog';
import { BRAND } from '@/content/brand';
import {
  formatBlogDate,
  getPrimaryBlogCategory,
  resolveBlogCategoryName,
  resolveBlogTitle,
} from '@/lib/blog-utils';

interface Props {
  posts: BlogPost[];
  locale: string;
  t: (key: string) => string;
}

export default function BlogPostRelatedPosts({ posts, locale, t }: Props) {
  if (posts.length === 0) return null;
  const isRTL = locale === 'ar';

  return (
    <section
      aria-labelledby="related-articles-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="pt-10 border-t border-neutral-200/80">
        <h2
          id="related-articles-heading"
          className="text-xl sm:text-2xl font-bold text-neutral-900 mb-6"
        >
          {t('relatedPosts')}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => {
            const title = resolveBlogTitle(post, locale);
            const primaryCat = getPrimaryBlogCategory(post);
            const categoryName = resolveBlogCategoryName(primaryCat, locale);
            const publishedIso = post.publishedAt || post.createdAt;
            const publishDate = formatBlogDate(publishedIso, locale, true);

            return (
              <article
                key={post.id}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-neutral-100 hover:shadow-md transition-all duration-300"
              >
                <Link href={`/${locale}/blog/${post.slug}`} className="block h-full">
                  <div className="relative aspect-[16/9] overflow-hidden bg-neutral-100">
                    {post.featuredImageUrl ? (
                      <Image
                        src={post.featuredImageUrl}
                        alt={title}
                        width={640}
                        height={360}
                        loading="lazy"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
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
                  </div>

                  <div className="p-5">
                    <h3 className="text-base font-semibold text-neutral-900 leading-snug line-clamp-2 mb-3 group-hover:text-brand transition-colors">
                      {title}
                    </h3>

                    <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 pt-3 border-t border-neutral-100">
                      <span className="truncate">{post.authorName}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        {publishDate && (
                          <time dateTime={publishedIso}>{publishDate}</time>
                        )}
                        {post.readTime > 0 && (
                          <>
                            <span aria-hidden="true">•</span>
                            <span>
                              {post.readTime} {t('minRead')}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
