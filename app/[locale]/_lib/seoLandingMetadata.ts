import type { Metadata } from 'next';
import { NOINDEX_ROBOTS, stripHtmlAndDecodeEntities } from '@/lib/seo';
import {
  evaluateSeoLandingIndexability,
  resolveSeoLandingSlug,
} from '@/lib/api/server/seo-landings';
import type { SeoLandingDetail, SeoLandingKind } from '@/types/api/seo-landing.types';
import type { Product } from '@/types/models/product';

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

function buildFallbackTitle(
  kind: SeoLandingKind,
  name: string,
  lang: 'ar' | 'en',
): string {
  if (lang === 'ar') {
    return kind === 'ingredient'
      ? `منتجات ${name} للعناية بالبشرة في مصر | صفصافه`
      : `منتجات ${name} للعناية بالبشرة في مصر | صفصافه`;
  }
  return `${name} Skincare Products in Egypt | Safsafah`;
}

function buildFallbackDescription(
  kind: SeoLandingKind,
  name: string,
  lang: 'ar' | 'en',
): string {
  if (lang === 'ar') {
    return kind === 'ingredient'
      ? `تسوقي أفضل منتجات ${name} الأصلية للعناية بالبشرة في مصر عبر صفصافه، مع نصائح الاستخدام والروتين المناسب وتوصيل سريع والدفع عند الاستلام.`
      : `اكتشفي أفضل منتجات العناية بالبشرة لعلاج ${name} في مصر عبر صفصافه، مختارة بعناية من ماركات عالمية أصلية مع توصيل سريع والدفع عند الاستلام.`;
  }
  return kind === 'ingredient'
    ? `Shop authentic ${name} skincare products in Egypt at Safsafah. Discover expert layering tips, curated routines, fast delivery, and cash on delivery.`
    : `Shop targeted skincare for ${name} in Egypt at Safsafah. Explore dermatologist-trusted formulas, curated 3-step routines, and cash on delivery.`;
}

export function buildSeoLandingMetadata({
  kind,
  entity,
  products,
  locale,
  slug,
}: {
  kind: SeoLandingKind;
  entity: SeoLandingDetail;
  products: Product[];
  locale: string;
  slug: string;
}): Metadata {
  const lang: 'ar' | 'en' = locale === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  const segment = kind === 'ingredient' ? 'ingredient' : 'concern';

  const displayName =
    (isAr ? entity.nameAr : entity.nameEn)?.trim() ||
    entity.nameEn ||
    entity.nameAr;

  const customTitle = stripHtmlAndDecodeEntities(
    isAr ? entity.seoTitleAr : entity.seoTitleEn,
  );
  const rawTitle = customTitle || buildFallbackTitle(kind, displayName, lang);

  const hasBrandSuffix =
    rawTitle.includes('صفصافه') ||
    rawTitle.includes('صفصافة') ||
    rawTitle.toLowerCase().includes('safsafah');

  const title: Metadata['title'] = hasBrandSuffix ? { absolute: rawTitle } : rawTitle;

  const customDesc = stripHtmlAndDecodeEntities(
    isAr ? entity.metaDescriptionAr : entity.metaDescriptionEn,
  );
  const description = customDesc || buildFallbackDescription(kind, displayName, lang);

  const slugEn = resolveSeoLandingSlug(entity, 'en', slug);
  const slugAr = resolveSeoLandingSlug(entity, 'ar', slug);
  const currentSlug = lang === 'en' ? slugEn : slugAr;
  const canonicalUrl = `${BASE_URL}/${lang}/${segment}/${currentSlug}`;

  const isIndexable = evaluateSeoLandingIndexability(entity, products);

  const firstImage =
    entity.featuredProducts[0]?.product?.image ||
    products.find((p) => Boolean(p.image))?.image ||
    undefined;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'en-EG': `${BASE_URL}/en/${segment}/${slugEn}`,
        'ar-EG': `${BASE_URL}/ar/${segment}/${slugAr}`,
        'x-default': `${BASE_URL}/en/${segment}/${slugEn}`,
      },
    },
    robots: isIndexable
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-snippet': -1,
            'max-image-preview': 'large',
            'max-video-preview': -1,
          },
        }
      : NOINDEX_ROBOTS,
    openGraph: {
      type: 'website',
      title: rawTitle,
      description,
      url: canonicalUrl,
      siteName: isAr ? 'Safsafah | صفصافه' : 'Safsafah',
      locale: isAr ? 'ar_EG' : 'en_US',
      images: firstImage ? [{ url: firstImage, alt: displayName }] : [],
    },
    twitter: {
      card: firstImage ? 'summary_large_image' : 'summary',
      title: rawTitle,
      description,
      images: firstImage ? [firstImage] : [],
    },
  };
}

export function buildSeoLandingHubMetadata({
  kind,
  locale,
  hasItems,
}: {
  kind: SeoLandingKind;
  locale: string;
  hasItems: boolean;
}): Metadata {
  const lang: 'ar' | 'en' = locale === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  const routePath = kind === 'ingredient' ? '/ingredients' : '/concerns';
  const canonicalUrl = `${BASE_URL}/${lang}${routePath}`;

  const rawTitle =
    kind === 'ingredient'
      ? isAr
        ? 'دليل المكونات الفعالة للعناية بالبشرة في مصر | صفصافه'
        : 'Active Skincare Ingredients Guide in Egypt | Safsafah'
      : isAr
        ? 'دليل مشاكل البشرة وحلولها في مصر | صفصافه'
        : 'Skin Concerns & Targeted Solutions in Egypt | Safsafah';

  const description =
    kind === 'ingredient'
      ? isAr
        ? 'تصفحي دليل المكونات الفعالة في صفصافه مصر مثل النياسيناميد والريتينول وحمض الهيالورونيك، واكتشفي المنتجات الأصلية المناسبة لبشرتك.'
        : 'Explore Safsafah Egypt’s directory of active skincare ingredients including niacinamide, hyaluronic acid, retinol, and more with curated routines.'
      : isAr
        ? 'اكتشفي حلول مشاكل البشرة في مصر عبر صفصافه مثل حب الشباب والتصبغات والجفاف والحساسية مع منتجات أصلية وروتين عناية متكامل.'
        : 'Browse targeted skincare solutions by skin concern at Safsafah Egypt, from acne and hyperpigmentation to dryness and barrier repair.';

  return {
    title: { absolute: rawTitle },
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'en-EG': `${BASE_URL}/en${routePath}`,
        'ar-EG': `${BASE_URL}/ar${routePath}`,
        'x-default': `${BASE_URL}/en${routePath}`,
      },
    },
    robots: hasItems
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-snippet': -1,
            'max-image-preview': 'large',
            'max-video-preview': -1,
          },
        }
      : NOINDEX_ROBOTS,
    openGraph: {
      type: 'website',
      title: rawTitle,
      description,
      url: canonicalUrl,
      siteName: isAr ? 'Safsafah | صفصافه' : 'Safsafah',
      locale: isAr ? 'ar_EG' : 'en_US',
    },
    twitter: {
      card: 'summary',
      title: rawTitle,
      description,
    },
  };
}
