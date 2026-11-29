import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import enBlog from '@/locales/en/blog.json';
import arBlog from '@/locales/ar/blog.json';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import {
  BLOG_PAGE_SIZE,
  getBlogCategoriesServer,
  getBlogPostsServer,
  type RawSearchParams,
} from '@/lib/api/server';
import {
  getSiteUrl,
  hasEnglishBlogContent,
  resolveBlogCategoryName,
  resolveBlogTitle,
} from '@/lib/blog-utils';
import BlogHero from './_components/BlogHero';
import BlogSidebar from './_components/BlogSidebar';
import MobileBlogFilters from './_components/MobileBlogFilters';
import BlogGrid from './_components/BlogGrid';
import BlogPagination from './_components/BlogPagination';

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
};

function makeT(locale: string) {
  const dict = locale === 'ar' ? arBlog : enBlog;
  return (key: string): string => (dict as Record<string, string>)[key] ?? key;
}

function firstParam(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) return fallback;
  return Number(trimmed);
}

function parseOptionalPositiveInt(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) return undefined;
  return Number(trimmed);
}

function buildBlogIndexHref(
  locale: string,
  opts: {
    page?: number;
    categorySlug?: string;
    categoryId?: number;
    search?: string;
  } = {},
): string {
  const params = new URLSearchParams();
  if (opts.categorySlug) {
    params.set('category', opts.categorySlug);
  } else if (opts.categoryId) {
    params.set('category_id', String(opts.categoryId));
  }
  if (opts.search) {
    params.set('search', opts.search);
  }
  if (opts.page && opts.page > 1) {
    params.set('page', String(opts.page));
  }
  const qs = params.toString();
  return `/${locale}/blog${qs ? `?${qs}` : ''}`;
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== 'ar' && locale !== 'en') {
    notFound();
  }

  const sp = await searchParams;
  const page = parsePositiveInt(firstParam(sp.page), 1);
  const categorySlug = firstParam(sp.category)?.trim() || '';
  const categoryId = parseOptionalPositiveInt(firstParam(sp.category_id));
  const search = firstParam(sp.search)?.trim() || '';

  const [postsResult, categories] = await Promise.all([
    getBlogPostsServer(page, BLOG_PAGE_SIZE, search, categorySlug, categoryId),
    getBlogCategoriesServer(),
  ]);

  if (
    postsResult.status === 'ok' &&
    page > 1 &&
    postsResult.data.total > 0 &&
    page > postsResult.data.lastPage
  ) {
    notFound();
  }

  const isAr = locale === 'ar';
  const siteUrl = getSiteUrl();
  const activeCategory = categories.find(
    (c) =>
      (categorySlug && c.slug === categorySlug) ||
      (categoryId != null && c.id === categoryId),
  );
  const activeCategoryName = resolveBlogCategoryName(activeCategory, locale);

  const pageSuffixAr = page > 1 ? ` – صفحة ${page}` : '';
  const pageSuffixEn = page > 1 ? ` – Page ${page}` : '';

  const rawTitle = activeCategoryName
    ? isAr
      ? `${activeCategoryName} – مدونة صفصافه${pageSuffixAr} | صفصافه`
      : `${activeCategoryName} – Safsafah Blog${pageSuffixEn} | Safsafah`
    : isAr
      ? `مدونة صفصافه${pageSuffixAr} | نصائح العناية بالبشرة والجمال`
      : `Safsafah Blog${pageSuffixEn} | Skincare Guides & Beauty Tips`;

  const description = activeCategoryName
    ? isAr
      ? `تصفحي مقالات ${activeCategoryName} في مدونة صفصافه${pageSuffixAr}. نصائح خبراء العناية بالبشرة ومراجعات المنتجات الأصلية.`
      : `Browse ${activeCategoryName} articles on the Safsafah Blog${pageSuffixEn}. Expert skincare advice and authentic product guides.`
    : isAr
      ? `اكتشفي أحدث مقالات العناية بالبشرة والجمال من مدونة صفصافه${pageSuffixAr}. نصائح خبراء، مكونات فعالة، وروتينات مختارة بعناية.`
      : `Discover the latest skincare guides, ingredient breakdowns, and beauty routines from the Safsafah Blog${pageSuffixEn}.`;

  const canonicalPath = buildBlogIndexHref(locale, {
    page,
    categorySlug: categorySlug || undefined,
    categoryId,
  });
  const canonicalUrl = `${siteUrl}${canonicalPath}`;

  const arPath = buildBlogIndexHref('ar', {
    page,
    categorySlug: categorySlug || undefined,
    categoryId,
  });
  const enPath = buildBlogIndexHref('en', {
    page,
    categorySlug: categorySlug || undefined,
    categoryId,
  });

  const ogImage = `${siteUrl}/safsafah-logo1.png`;

  return {
    title: { absolute: rawTitle },
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ar: `${siteUrl}${arPath}`,
        en: `${siteUrl}${enPath}`,
        'x-default': `${siteUrl}${arPath}`,
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
        'max-video-preview': -1,
      },
    },
    openGraph: {
      type: 'website',
      title: rawTitle,
      description,
      url: canonicalUrl,
      siteName: isAr ? 'صفصافه | Safsafah' : 'Safsafah',
      locale: isAr ? 'ar_EG' : 'en_US',
      images: [{ url: ogImage, alt: rawTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: rawTitle,
      description,
      images: [ogImage],
    },
  };
}

export default async function BlogPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  if (locale !== 'ar' && locale !== 'en') {
    notFound();
  }

  const sp = await searchParams;
  const page = parsePositiveInt(firstParam(sp.page), 1);
  const categorySlug = firstParam(sp.category)?.trim() || '';
  const categoryId = parseOptionalPositiveInt(firstParam(sp.category_id));
  const search = firstParam(sp.search)?.trim() || '';

  const isRTL = locale === 'ar';
  const t = makeT(locale);
  const siteUrl = getSiteUrl();

  const [postsResult, categories] = await Promise.all([
    getBlogPostsServer(page, BLOG_PAGE_SIZE, search, categorySlug, categoryId),
    getBlogCategoriesServer(),
  ]);

  if (
    postsResult.status === 'ok' &&
    page > 1 &&
    postsResult.data.total > 0 &&
    page > postsResult.data.lastPage
  ) {
    notFound();
  }

  const listData =
    postsResult.status === 'ok'
      ? postsResult.data
      : {
          posts: [],
          total: 0,
          currentPage: page,
          lastPage: 1,
          perPage: BLOG_PAGE_SIZE,
          hasMore: false,
        };

  const { posts, total, currentPage, lastPage, perPage } = listData;
  const hasFilters = Boolean(search || categorySlug || categoryId);
  const activeCategory = categories.find(
    (c) =>
      (categorySlug && c.slug === categorySlug) ||
      (categoryId != null && c.id === categoryId),
  );
  const activeCategoryName = resolveBlogCategoryName(activeCategory, locale);

  const featuredPost =
    !hasFilters && currentPage === 1 && posts.length > 0
      ? posts.find((p) => p.featured) ?? posts[0]
      : null;

  const buildHref = (opts: {
    page?: number;
    categorySlug?: string;
    search?: string;
  }) =>
    buildBlogIndexHref(locale, {
      page: opts.page,
      categorySlug: opts.categorySlug,
      search: opts.search,
    });

  const buildPageHref = (targetPage: number) =>
    buildBlogIndexHref(locale, {
      page: targetPage,
      categorySlug: categorySlug || undefined,
      categoryId,
      search: search || undefined,
    });

  const startIndex = total === 0 ? 0 : (currentPage - 1) * perPage + 1;
  const endIndex = Math.min(total, (currentPage - 1) * perPage + posts.length);

  const pageUrl = `${siteUrl}${buildBlogIndexHref(locale, {
    page: currentPage,
    categorySlug: categorySlug || undefined,
    categoryId,
  })}`;

  const indexJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${siteUrl}/${locale}/blog#blog`,
        name: t('title'),
        description: t('subtitle'),
        url: pageUrl,
        inLanguage: isRTL ? 'ar' : 'en',
        publisher: {
          '@type': 'Organization',
          '@id': `${siteUrl}#organization`,
          name: 'Safsafah',
        },
        blogPost: posts.map((p) => {
          const targetLocale =
            locale === 'en' && !hasEnglishBlogContent(p) ? 'ar' : locale;
          return {
            '@type': 'BlogPosting',
            headline: resolveBlogTitle(p, targetLocale),
            url: `${siteUrl}/${targetLocale}/blog/${p.slug}`,
            datePublished: p.publishedAt || p.createdAt,
            author: {
              '@type': 'Person',
              name: p.authorName,
            },
          };
        }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: t('breadcrumbHome'),
            item: `${siteUrl}/${locale}`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: t('breadcrumbBlog'),
            item: `${siteUrl}/${locale}/blog`,
          },
        ],
      },
    ],
  };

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

            {postsResult.status === 'error' ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-neutral-100">
                <p className="text-neutral-600">
                  {isRTL
                    ? 'تعذر تحميل المقالات حالياً. يرجى المحاولة لاحقاً.'
                    : 'Unable to load articles right now. Please try again shortly.'}
                </p>
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-neutral-100 px-4">
                <p className="text-2xl mb-2" aria-hidden="true">✦</p>
                <p className="text-neutral-700 font-medium">{t('noResults')}</p>
                <p className="text-sm text-neutral-500 mt-1">{t('noResultsHint')}</p>
                {hasFilters && (
                  <Link
                    href={`/${locale}/blog`}
                    className="inline-block mt-5 px-5 py-2.5 rounded-full text-sm font-medium bg-brand text-white hover:opacity-90 transition-opacity"
                  >
                    {t('clearAll')}
                  </Link>
                )}
              </div>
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
