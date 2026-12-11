import type { Metadata } from 'next';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import { getSiteUrl } from '@/lib/blog-utils';
import type { RawSearchParams } from '@/lib/api/server';
import BlogHero from './_components/BlogHero';
import BlogSidebar from './_components/BlogSidebar';
import MobileBlogFilters from './_components/MobileBlogFilters';
import BlogGrid from './_components/BlogGrid';
import BlogPagination from './_components/BlogPagination';
import BlogEmptyState from './_components/BlogEmptyState';
import { buildBlogIndexHref, loadBlogIndex, makeT, parseBlogQuery } from './_lib/blog-query';
import { buildBlogIndexJsonLd, buildBlogIndexMetadata } from './_lib/blog-seo';

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const query = parseBlogQuery(await searchParams);
  const { activeCategoryName } = await loadBlogIndex(
    locale,
    query,
    'Failed to fetch blog posts metadata',
  );
  return buildBlogIndexMetadata(locale, query, activeCategoryName);
}

export default async function BlogPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const query = parseBlogQuery(await searchParams);
  const { categorySlug, categoryId, search } = query;

  const { list, categories, activeCategoryName } = await loadBlogIndex(
    locale,
    query,
    'Failed to fetch blog posts',
  );
  const { posts, total, currentPage, lastPage, perPage } = list;

  const isRTL = locale === 'ar';
  const t = makeT(locale);
  const hasFilters = Boolean(search || categorySlug || categoryId);

  const featuredPost =
    !hasFilters && currentPage === 1 && posts.length > 0
      ? (posts.find((p) => p.featured) ?? posts[0])
      : null;

  const buildHref = (opts: { page?: number; categorySlug?: string; search?: string }) =>
    buildBlogIndexHref(locale, opts);

  const buildPageHref = (targetPage: number) =>
    buildBlogIndexHref(locale, {
      page: targetPage,
      categorySlug: categorySlug || undefined,
      categoryId,
      search: search || undefined,
    });

  const startIndex = total === 0 ? 0 : (currentPage - 1) * perPage + 1;
  const endIndex = Math.min(total, (currentPage - 1) * perPage + posts.length);

  const pageUrl = `${getSiteUrl()}${buildBlogIndexHref(locale, {
    page: currentPage,
    categorySlug: categorySlug || undefined,
    categoryId,
  })}`;
  const indexJsonLd = buildBlogIndexJsonLd({ locale, t, pageUrl, posts });

  return (
    <main className="min-h-screen bg-brand-cream" dir={isRTL ? 'rtl' : 'ltr'}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(indexJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      {/* Breadcrumb: Home > Blog */}
      <Breadcrumbs
        items={[
          { label: t('breadcrumbHome'), href: `/${locale}` },
          { label: t('breadcrumbBlog') },
        ]}
        locale={locale}
        ariaLabel={isRTL ? 'مسار التنقل' : 'Breadcrumb'}
      />

      {/* Page heading — strictly one H1 before any H2 */}
      <header className="max-w-7xl mx-auto px-4 pt-10 pb-6">
        <h1 className="text-3xl md:text-4xl font-light tracking-widest uppercase text-brand-charcoal">
          {activeCategoryName ? `${t('title')} — ${activeCategoryName}` : t('title')}
        </h1>
        <p className="text-neutral-600 mt-2 text-sm tracking-wide">
          {t('subtitle')}
        </p>
      </header>

      {/* Featured hero on page 1 when unfiltered */}
      {featuredPost && (
        <div className="mb-8">
          <BlogHero
            post={featuredPost}
            locale={locale}
            labels={{
              featuredPost: t('featuredPost'),
              heroReadMore: t('heroReadMore'),
              minRead: t('minRead'),
              byAuthor: t('byAuthor'),
            }}
          />
        </div>
      )}

      {/* Mobile filters */}
      <MobileBlogFilters
        locale={locale}
        categories={categories}
        selectedCategorySlug={categorySlug}
        selectedCategoryId={categoryId}
        searchQuery={search}
        buildHref={buildHref}
        labels={{
          searchPlaceholder: t('searchPlaceholder'),
          searchSubmit: t('searchSubmit'),
          allCategories: t('allCategories'),
        }}
      />

      {/* Main layout */}
      <div className="max-w-7xl mx-auto px-4 pt-4 pb-20">
        <div className="grid md:grid-cols-[280px_1fr] gap-10">
          {/* Desktop Sidebar */}
          <BlogSidebar
            locale={locale}
            categories={categories}
            selectedCategorySlug={categorySlug}
            selectedCategoryId={categoryId}
            searchQuery={search}
            recentPosts={posts.slice(0, 3)}
            buildHref={buildHref}
            labels={{
              searchPlaceholder: t('searchPlaceholder'),
              searchSubmit: t('searchSubmit'),
              categories: t('categories'),
              allCategories: t('allCategories'),
              recentPosts: t('recentPosts'),
              minRead: t('minRead'),
            }}
          />

          {/* Posts list section */}
          <section aria-labelledby="blog-articles-heading">
            <h2 id="blog-articles-heading" className="sr-only">
              {activeCategoryName || t('latestArticles')}
            </h2>

            {posts.length === 0 ? (
              <BlogEmptyState
                locale={locale}
                hasFilters={hasFilters}
                labels={{
                  noResults: t('noResults'),
                  noResultsHint: t('noResultsHint'),
                  clearAll: t('clearAll'),
                }}
              />
            ) : (
              <>
                <p className="text-sm text-neutral-500 mb-6">
                  {t('showing')} {startIndex}–{endIndex} {t('of')} {total} {t('results')}
                </p>

                <BlogGrid
                  posts={posts}
                  locale={locale}
                  labels={{
                    minRead: t('minRead'),
                    arabicOnlyBadge: t('arabicOnlyBadge'),
                  }}
                />

                <BlogPagination
                  currentPage={currentPage}
                  lastPage={lastPage}
                  locale={locale}
                  buildPageHref={buildPageHref}
                  labels={{
                    previous: t('previous'),
                    next: t('next'),
                    paginationLabel: t('paginationLabel'),
                  }}
                />
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
