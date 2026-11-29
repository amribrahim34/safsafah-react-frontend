import Image from 'next/image';
import Link from 'next/link';
import type { BlogCategory, BlogPost } from '@/types/models/blog';
import { BRAND } from '@/content/brand';
import {
  hasEnglishBlogContent,
  resolveBlogCategoryName,
  resolveBlogTitle,
} from '@/lib/blog-utils';

interface BlogSidebarProps {
  locale: string;
  categories: BlogCategory[];
  selectedCategorySlug: string;
  selectedCategoryId?: number;
  searchQuery: string;
  recentPosts: BlogPost[];
  buildHref: (opts: { page?: number; categorySlug?: string; search?: string }) => string;
  labels: {
    searchPlaceholder: string;
    searchSubmit: string;
    categories: string;
    allCategories: string;
    recentPosts: string;
    minRead: string;
  };
}

export default function BlogSidebar({
  locale,
  categories,
  selectedCategorySlug,
  selectedCategoryId,
  searchQuery,
  recentPosts,
  buildHref,
  labels,
}: BlogSidebarProps) {
  const isRTL = locale === 'ar';
  const hasCategoryFilter = Boolean(selectedCategorySlug || selectedCategoryId);

  return (
    <aside className="hidden md:flex flex-col gap-8" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Search form — works natively without JS */}
      <form method="GET" action={`/${locale}/blog`} className="relative">
        {selectedCategorySlug && (
          <input type="hidden" name="category" value={selectedCategorySlug} />
        )}
        <input
          type="search"
          name="search"
          defaultValue={searchQuery}
          placeholder={labels.searchPlaceholder}
          aria-label={labels.searchPlaceholder}
          className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 pe-10 text-sm text-neutral-800 placeholder-neutral-400 outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all"
        />
        <button
          type="submit"
          aria-label={labels.searchSubmit}
          className="absolute top-1/2 -translate-y-1/2 end-3 text-neutral-400 hover:text-brand transition-colors"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </button>
      </form>

      {/* Categories — crawlable links */}
      {categories.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-4">
            {labels.categories}
          </h2>
          <ul className="space-y-1">
            <li>
              <Link
                href={buildHref({ search: searchQuery || undefined })}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-all hover:bg-neutral-100"
                style={
                  !hasCategoryFilter
                    ? { backgroundColor: BRAND.primary, color: '#fff' }
                    : { color: '#4b5563' }
                }
              >
                <span>{labels.allCategories}</span>
              </Link>
            </li>
            {categories.map((cat) => {
              const name = resolveBlogCategoryName(cat, locale);
              const isActive =
                (selectedCategorySlug && cat.slug === selectedCategorySlug) ||
                (selectedCategoryId != null && cat.id === selectedCategoryId);
              return (
                <li key={cat.id}>
                  <Link
                    href={buildHref({
                      categorySlug: cat.slug,
                      search: searchQuery || undefined,
                    })}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-all hover:bg-neutral-100"
                    style={
                      isActive
                        ? { backgroundColor: BRAND.primary, color: '#fff' }
                        : { color: '#374151' }
                    }
                  >
                    <span>{name}</span>
                    {cat.postCount != null && (
                      <span className="text-xs opacity-60">{cat.postCount}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Recent Posts */}
      {recentPosts.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-4">
            {labels.recentPosts}
          </h2>
          <ul className="space-y-4">
            {recentPosts.slice(0, 3).map((post) => {
              const targetLocale =
                locale === 'en' && !hasEnglishBlogContent(post) ? 'ar' : locale;
              const title = resolveBlogTitle(post, targetLocale);
              return (
                <li key={post.id}>
                  <Link
                    href={`/${targetLocale}/blog/${post.slug}`}
                    className="flex gap-3 group"
                  >
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-neutral-100 flex-shrink-0">
                      {post.featuredImageUrl && (
                        <Image
                          src={post.featuredImageUrl}
                          alt={title}
                          width={64}
                          height={64}
                          loading="lazy"
                          sizes="64px"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex flex-col justify-center">
                      <p className="text-sm font-medium text-neutral-700 leading-snug line-clamp-2 group-hover:text-brand transition-colors">
                        {title}
                      </p>
                      {post.readTime > 0 && (
                        <span className="text-xs text-neutral-400 mt-1">
                          {post.readTime} {labels.minRead}
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </aside>
  );
}
