import type { BlogPost } from '@/types/models/blog';
import {
  getPrimaryBlogCategory,
  getSiteUrl,
  resolveAbsoluteMediaUrl,
  resolveBlogCategoryName,
  resolveBlogMetaDescription,
  resolveBlogTitle,
} from '@/lib/blog-utils';
import { getFixedT } from '@/lib/i18n-helpers';

interface Options {
  post: BlogPost;
  locale: string;
  slug: string;
}

export function buildBlogJsonLd({ post, locale, slug }: Options) {
  const siteUrl = getSiteUrl();
  const isAr = locale !== 'en';
  const t = getFixedT(locale, 'common');
  const articleUrl = `${siteUrl}/${locale}/blog/${slug}`;
  const title = resolveBlogTitle(post, locale);
  const description = resolveBlogMetaDescription(post, locale);
  const primaryCategory = getPrimaryBlogCategory(post);
  const categoryName = resolveBlogCategoryName(primaryCategory, locale);
  const imageUrl = resolveAbsoluteMediaUrl(
    post.ogImageUrl || post.featuredImageUrl,
    siteUrl,
  );
  const datePublished = post.publishedAt || post.createdAt;
  const dateModified = post.updatedAt || datePublished;
  const authorName = post.authorName || 'Safsafah';

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${articleUrl}#article`,
        headline: title,
        ...(description ? { description } : {}),
        image: {
          '@type': 'ImageObject',
          url: imageUrl,
          width: 1200,
          height: 630,
        },
        datePublished,
        dateModified,
        author: {
          '@type': 'Person',
          name: authorName,
        },
        publisher: {
          '@type': 'Organization',
          '@id': `${siteUrl}#organization`,
          name: 'Safsafah',
          url: siteUrl,
          logo: {
            '@type': 'ImageObject',
            url: `${siteUrl}/safsafah-logo1.png`,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': articleUrl,
        },
        ...(categoryName ? { articleSection: categoryName } : {}),
        inLanguage: isAr ? 'ar' : 'en',
        ...(post.readTime > 0 ? { timeRequired: `PT${post.readTime}M` } : {}),
        url: articleUrl,
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${articleUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: t('buildBlogJsonLd.home'),
            item: `${siteUrl}/${locale}`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: t('buildBlogJsonLd.blog'),
            item: `${siteUrl}/${locale}/blog`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: title,
            item: articleUrl,
          },
        ],
      },
    ],
  };
}
