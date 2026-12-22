import type { Metadata } from 'next';
import type { LandingLang, Bilingual, LandingProductBase, LandingProductContent } from '@/components/landing/types';
import { getLandingProduct } from '@/lib/api/server/landing';
import type { LandingOffer } from '@/lib/landing-offer';
import { buildOfferShippingDetails } from '@/lib/seo';
import { buildReturnPolicy } from '@/lib/return-policy';
import { ogLocaleFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

/**
 * Everything the SEO layer needs to know about one landing page. Each landing page declares
 * one of these next to its product data, so metadata and structured data live in one place.
 */
export interface LandingPageConfig<P extends LandingProductContent = LandingProductContent> {
  product: P;
  /** Route below the locale segment, e.g. `/landing/tetra-glow`. */
  path: string;
  seo: {
    title: (isAr: boolean) => string;
    /** `offer` is the live price: build any price wording from it. */
    description: (isAr: boolean, offer: LandingOffer) => string;
    keywords: (isAr: boolean) => string[];
    /** Used for Open Graph / Twitter when the product has no gallery image. */
    fallbackImage: string;
    imageType: 'image/jpeg' | 'image/png';
  };
  schema: {
    brand: string;
    sku: string;
    mpn: string;
    /** Only for own-brand products: names Safsafah as the manufacturer. */
    manufacturer?: string;
  };
  breadcrumb: {
    category: Bilingual;
    /** Name of the last crumb inside the BreadcrumbList structured data. */
    schemaLabel: Bilingual;
    /** Label of the last crumb shown on the page. */
    label: Bilingual;
  };
}

export type LandingPageProps = { params: Promise<{ locale: string }> };

export const LANDING_STATIC_PARAMS = [{ locale: 'en' }, { locale: 'ar' }];

export function generateLandingStaticParams() {
  return LANDING_STATIC_PARAMS;
}

export async function resolveLandingLang(params: LandingPageProps['params']): Promise<LandingLang> {
  const { locale } = await params;
  return locale === 'en' ? 'en' : 'ar';
}

const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL ?? 'https://safsafah.com';

/** Offers stay valid until the end of the current year (a rolling promotional window). */
const priceValidUntil = () => `${new Date().getFullYear()}-12-31`;

export async function buildLandingMetadata(
  config: LandingPageConfig,
  { params }: LandingPageProps,
): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const t = getFixedT(locale, 'landingShared');
  const { path, seo } = config;
  const product = await getLandingProduct(config.product);

  const title = seo.title(isAr);
  const description = seo.description(isAr, product);
  const base = siteUrl();
  const canonicalUrl = `${base}/${locale}${path}`;
  const mainImage = `${base}${product.images[0]?.src || seo.fallbackImage}`;

  return {
    title,
    description,
    keywords: seo.keywords(isAr),
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'ar-EG': `${base}/ar${path}`,
        'en-EG': `${base}/en${path}`,
        'x-default': `${base}/ar${path}`,
      },
    },
    openGraph: {
      type: 'website',
      url: canonicalUrl,
      title,
      description,
      siteName: t('landingseo.siteName'),
      locale: ogLocaleFor(isAr),
      images: [
        {
          url: mainImage,
          width: 1200,
          height: 1200,
          alt: isAr ? product.nameAr : product.nameEn,
          type: seo.imageType,
        },
      ],
    },
    twitter: { card: 'summary_large_image', title, description, images: [mainImage] },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
    },
    other: {
      // Geographic targeting for Egypt (read by some crawlers from <meta>).
      'geo.region': 'EG',
      'geo.placename': 'Egypt',
      'geo.position': '26.8206;30.8025',
      ICBM: '26.8206, 30.8025',
      // Price signals for search parsers, only while the product is actually sold.
      ...(product.listed && {
        'product:price:amount': String(product.price),
        'product:price:currency': 'EGP',
        ...(product.discountPercentage > 0 && {
          'product:sale_price:amount': String(product.price),
          'product:original_price:amount': String(product.originalPrice),
        }),
        'product:availability': product.inStock ? 'in stock' : 'out of stock',
        'product:condition': 'new',
        'product:price_valid_until': priceValidUntil(),
      }),
    },
  };
}

/** Product, BreadcrumbList and FAQPage structured data for one landing page. */
export function buildLandingJsonLd(config: LandingPageConfig<LandingProductBase>, lang: LandingLang) {
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'landingShared');
  const { product, path, schema, breadcrumb } = config;
  const base = siteUrl();
  const pageUrl = `${base}/${lang}${path}`;
  const pick = (value: Bilingual) => (isAr ? value.ar : value.en);

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${pageUrl}#product`,
    name: isAr ? product.nameAr : product.nameEn,
    description: isAr ? product.taglineAr : product.taglineEn,
    url: pageUrl,
    image: product.images.map((img) => `${base}${img.src}`),
    sku: schema.sku,
    mpn: schema.mpn,
    brand: { '@type': 'Brand', name: schema.brand },
    ...(schema.manufacturer && {
      manufacturer: { '@type': 'Organization', name: schema.manufacturer, url: base },
    }),
    offers: {
      '@type': 'Offer',
      url: pageUrl,
      priceCurrency: 'EGP',
      price: product.price,
      priceValidUntil: priceValidUntil(),
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      hasMerchantReturnPolicy: buildReturnPolicy(),
      shippingDetails: buildOfferShippingDetails(product.price),
      seller: { '@type': 'Organization', name: 'Safsafah', url: base },
    },
    // No aggregateRating or review here on purpose: the ratings shown on these pages were collected
    // on another site (Noon), and Google does not allow marking those up as this store's reviews.
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t('landingseo.home'), item: `${base}/${lang}` },
      { '@type': 'ListItem', position: 2, name: pick(breadcrumb.category), item: `${base}/${lang}/catalog` },
      { '@type': 'ListItem', position: 3, name: pick(breadcrumb.schemaLabel), item: pageUrl },
    ],
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: product.faqs.map((faq) => ({
      '@type': 'Question',
      name: isAr ? faq.questionAr : faq.questionEn,
      acceptedAnswer: { '@type': 'Answer', text: isAr ? faq.answerAr : faq.answerEn },
    })),
  };

  // A Product without a price is invalid, so an unlisted product gets none.
  return [...(product.listed ? [productJsonLd] : []), breadcrumbJsonLd, faqJsonLd];
}
