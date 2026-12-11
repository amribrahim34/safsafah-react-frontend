import type { Metadata } from 'next';
import { getSiteUrl, hasEnglishBlogContent, resolveBlogTitle } from '@/lib/blog-utils';
import { buildBlogIndexHref, type BlogQuery } from './blog-query';
import { ogLocaleFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

type Translate = (key: string) => string;
type BlogPostSummary = {
  slug: string;
  authorName?: string | null;
  publishedAt?: string | null;
  createdAt?: string | null;
} & Parameters<typeof hasEnglishBlogContent>[0];

/** Title, description, canonical and alternates for the blog index (all filters and pages). */
export function buildBlogIndexMetadata(
  locale: string,
  query: BlogQuery,
  activeCategoryName: string | undefined,
): Metadata {
  const { page, categorySlug, categoryId } = query;
  const isAr = locale === 'ar';
  const t = getFixedT(locale, 'common');
  const siteUrl = getSiteUrl();

  const pageSuffixAr = page > 1 ? ` – صفحة ${page}` : '';
  const pageSuffixEn = page > 1 ? ` – Page ${page}` : '';

  const title = activeCategoryName
    ? isAr
      ? `${activeCategoryName} – مدونة صفصافة${pageSuffixAr} | صفصافة`
      : `${activeCategoryName} – Safsafah Blog${pageSuffixEn} | Safsafah`
    : isAr
      ? `مدونة صفصافة${pageSuffixAr} | نصائح العناية بالبشرة والجمال`
      : `Safsafah Blog${pageSuffixEn} | Skincare Guides & Beauty Tips`;

  const description = activeCategoryName
    ? isAr
      ? `تصفحي مقالات ${activeCategoryName} في مدونة صفصافة${pageSuffixAr}. نصائح خبراء العناية بالبشرة ومراجعات المنتجات الأصلية.`
      : `Browse ${activeCategoryName} articles on the Safsafah Blog${pageSuffixEn}. Expert skincare advice and authentic product guides.`
    : isAr
      ? `اكتشفي أحدث مقالات العناية بالبشرة والجمال من مدونة صفصافة${pageSuffixAr}. نصائح خبراء، مكونات فعالة، وروتينات مختارة بعناية.`
      : `Discover the latest skincare guides, ingredient breakdowns, and beauty routines from the Safsafah Blog${pageSuffixEn}.`;

  const hrefFor = (hrefLocale: string) =>
    `${siteUrl}${buildBlogIndexHref(hrefLocale, {
      page,
      categorySlug: categorySlug || undefined,
      categoryId,
    })}`;
  const canonicalUrl = hrefFor(locale);
  const ogImage = `${siteUrl}/safsafah-logo1.png`;

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'ar-EG': hrefFor('ar'),
        'en-EG': hrefFor('en'),
        'x-default': hrefFor('ar'),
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
      title,
      description,
      url: canonicalUrl,
      siteName: t('blogseo.siteName'),
      locale: ogLocaleFor(isAr),
      images: [{ url: ogImage, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [ogImage] },
  };
}

/** Blog + BreadcrumbList structured data for the blog index. */
export function buildBlogIndexJsonLd(params: {
  locale: string;
  t: Translate;
  pageUrl: string;
  posts: BlogPostSummary[];
}) {
  const { locale, t, pageUrl, posts } = params;
  const siteUrl = getSiteUrl();

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${siteUrl}/${locale}/blog#blog`,
        name: t('title'),
        description: t('subtitle'),
        url: pageUrl,
        inLanguage: locale === 'ar' ? 'ar' : 'en',
        publisher: { '@type': 'Organization', '@id': `${siteUrl}#organization`, name: 'Safsafah' },
        blogPost: posts.map((p) => {
          const targetLocale = locale === 'en' && !hasEnglishBlogContent(p) ? 'ar' : locale;
          return {
            '@type': 'BlogPosting',
            headline: resolveBlogTitle(p, targetLocale),
            url: `${siteUrl}/${targetLocale}/blog/${p.slug}`,
            datePublished: p.publishedAt || p.createdAt,
            author: { '@type': 'Person', name: p.authorName },
          };
        }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: t('breadcrumbHome'), item: `${siteUrl}/${locale}` },
          { '@type': 'ListItem', position: 2, name: t('breadcrumbBlog'), item: `${siteUrl}/${locale}/blog` },
        ],
      },
    ],
  };
}
