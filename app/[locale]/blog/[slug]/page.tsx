import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import enBlog from '@/locales/en/blog.json';
import arBlog from '@/locales/ar/blog.json';
import {
  getBlogPostBySlugServer,
  getRecommendedBlogProductsServer,
  getRelatedBlogPostsServer,
} from '@/lib/api/server';
import {
  getPrimaryBlogCategory,
  getSiteUrl,
  hasArabicBlogContent,
  hasBlogLocaleContent,
  hasEnglishBlogContent,
  resolveAbsoluteMediaUrl,
  resolveBlogCategoryName,
  resolveBlogHtml,
  resolveBlogMetaDescription,
  resolveBlogSeoTitle,
  resolveBlogTitle,
} from '@/lib/blog-utils';
import { parseToc } from './_lib/parseToc';
import { preprocessHtml } from './_lib/preprocessHtml';
import BlogPostJsonLd from './_components/BlogPostJsonLd';
import BlogPostBreadcrumb from './_components/BlogPostBreadcrumb';
import BlogPostHero from './_components/BlogPostHero';
import BlogPostContent from './_components/BlogPostContent';
import BlogPostSidebar from './_components/BlogPostSidebar';
import BlogPostTocClient from './_components/BlogPostTocClient';
import BlogPostShareButtons from './_components/BlogPostShareButtons';
import BlogPostRelatedPosts from './_components/BlogPostRelatedPosts';

type PageParams = Promise<{ slug: string; locale: string }>;

function makeT(locale: string) {
  const dict = locale === 'ar' ? arBlog : enBlog;
  return (key: string): string => (dict as Record<string, string>)[key] ?? key;
}

export async function generateMetadata({ params }: { params: PageParams }): Promise<Metadata> {
  const { slug, locale } = await params;
  if (locale !== 'ar' && locale !== 'en') {
    notFound();
  }

  const isAr = locale === 'ar';
  const result = await getBlogPostBySlugServer(slug);

  if (result.status === 'not_found') {
    notFound();
  }

  if (result.status === 'error') {
    return {
      title: isAr ? 'المدونة' : 'Blog',
      robots: { index: true, follow: true },
    };
  }

  const post = result.data;
  if (!hasBlogLocaleContent(post, locale)) {
    notFound();
  }

  const canonicalSlug = post.slug || slug;
  const siteUrl = getSiteUrl();
  const articleUrl = `${siteUrl}/${locale}/blog/${canonicalSlug}`;
  const articleTitle = resolveBlogTitle(post, locale);
  const { rawTitle, hasCustomSeoTitle } = resolveBlogSeoTitle(post, locale);
  const hasBrandSuffix =
    rawTitle.includes('صفصافه') ||
    rawTitle.includes('صفصافة') ||
    rawTitle.toLowerCase().includes('safsafah');

  const title: Metadata['title'] =
    hasCustomSeoTitle || hasBrandSuffix ? { absolute: rawTitle } : rawTitle;
  const description = resolveBlogMetaDescription(post, locale) || undefined;
  const ogImage = resolveAbsoluteMediaUrl(
    post.ogImageUrl || post.featuredImageUrl,
    siteUrl,
  );
  const categoryName =
    resolveBlogCategoryName(getPrimaryBlogCategory(post), locale) || undefined;
  const publishedTime = post.publishedAt || post.createdAt || undefined;
  const modifiedTime = post.updatedAt || publishedTime;
  const bothExist = hasArabicBlogContent(post) && hasEnglishBlogContent(post);

  return {
    title,
    description,
    alternates: {
      canonical: articleUrl,
      ...(bothExist
        ? {
            languages: {
              ar: `${siteUrl}/ar/blog/${canonicalSlug}`,
              en: `${siteUrl}/en/blog/${canonicalSlug}`,
              'x-default': `${siteUrl}/ar/blog/${canonicalSlug}`,
            },
          }
        : {}),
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
      type: 'article',
      title: rawTitle,
      description,
      url: articleUrl,
      siteName: isAr ? 'صفصافه | Safsafah' : 'Safsafah',
      locale: isAr ? 'ar_EG' : 'en_US',
      images: [{ url: ogImage, width: 1200, height: 630, alt: articleTitle }],
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      authors: [post.authorName || 'Safsafah'],
      ...(categoryName ? { section: categoryName } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: rawTitle,
      description,
      images: [{ url: ogImage, alt: articleTitle }],
    },
  };
}

export default async function BlogPostPage({ params }: { params: PageParams }) {
  const { slug, locale } = await params;
  if (locale !== 'ar' && locale !== 'en') {
    notFound();
  }

  const isRTL = locale === 'ar';
  const t = makeT(locale);
  const siteUrl = getSiteUrl();

  const result = await getBlogPostBySlugServer(slug);
  if (result.status === 'not_found') {
    notFound();
  }

  if (result.status === 'error') {
    return (
      <main dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-[#FAF7F2]">
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold text-neutral-900 mb-3">
            {isRTL ? 'تعذر تحميل المقال حالياً' : 'Unable to load article right now'}
          </h1>
          <p className="text-neutral-600">
            {isRTL ? 'يرجى المحاولة مرة أخرى لاحقاً.' : 'Please try again shortly.'}
          </p>
        </div>
      </main>
    );
  }

  const post = result.data;
  if (!hasBlogLocaleContent(post, locale)) {
    notFound();
  }

  const canonicalSlug = post.slug || slug;
  const articleUrl = `${siteUrl}/${locale}/blog/${canonicalSlug}`;
  const articleTitle = resolveBlogTitle(post, locale);

  const [relatedPosts, recommendedProducts] = await Promise.all([
    getRelatedBlogPostsServer(post, locale, 3),
    getRecommendedBlogProductsServer(post, locale, 4),
  ]);

  const rawHtml = resolveBlogHtml(post, locale);
  const processedHtml = preprocessHtml(rawHtml, { articleTitle, siteUrl });
  const tocItems = parseToc(processedHtml);

  return (
    <main dir={isRTL ? 'rtl' : 'ltr'} className="min-h-screen bg-[#FAF7F2]">
      {/* Structured data: Article + BreadcrumbList */}
      <BlogPostJsonLd post={post} locale={locale} slug={canonicalSlug} />

      {/* Breadcrumb: Home > Blog > Article */}
      <BlogPostBreadcrumb post={post} locale={locale} t={t} />

      {/* Hero with single H1, author name, publish date, and eager featured image */}
      <BlogPostHero post={post} locale={locale} t={t} />

      {/* Article + Sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid lg:grid-cols-[1fr_300px] gap-10 xl:gap-14">
          {/* Article column */}
          <div className="min-w-0 bg-white rounded-3xl shadow-sm px-6 py-8 sm:px-10 sm:py-12">
            {tocItems.length > 0 && (
              <BlogPostTocClient tocItems={tocItems} locale={locale} variant="mobile" />
            )}

            <BlogPostContent
              html={processedHtml}
              locale={locale}
              recommendedProducts={recommendedProducts}
              t={t}
            />

            <div className="lg:hidden mt-10 pt-8 border-t border-neutral-100">
              <BlogPostShareButtons url={articleUrl} title={articleTitle} locale={locale} />
            </div>
          </div>

          {/* Desktop sidebar */}
          <BlogPostSidebar
            tocItems={tocItems}
            locale={locale}
            articleUrl={articleUrl}
            articleTitle={articleTitle}
          />
        </div>
      </div>

      {/* Related articles block */}
      <BlogPostRelatedPosts posts={relatedPosts} locale={locale} t={t} />
    </main>
  );
}
