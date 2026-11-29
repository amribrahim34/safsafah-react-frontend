import type { Metadata } from 'next';
import type { SiteSettings } from '@/lib/api/services/settings.service';

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

// ─── Utility / no-index pages ──────────────────────────────────────────────────
// These paths should never appear in Google's index. The set is used by both
// per-page/layout metadata and the middleware X-Robots-Tag injection.

export const NOINDEX_PATHS = new Set([
  '/cart',
  '/checkout',
  '/login',
  '/signup',
  '/account',
  '/orders',
  '/wallet-payment',
  '/quize',
  '/tetra-glow',
  '/catalog',
  '/contact',
  '/about',
  '/refund-policy',
]);

/**
 * Returns `true` when the given pathname (without locale prefix) should carry
 * `noindex, follow` robots directives.
 *
 * Matches any route whose first path segment is listed in `NOINDEX_PATHS`.
 */
export function shouldNoIndex(pathnameWithoutLocale: string, _hasSearchParams = false): boolean {
  const clean = pathnameWithoutLocale.replace(/\/+$/, '') || '/';
  const firstSegment = clean.split('/')[1] || '';
  return firstSegment !== '' && NOINDEX_PATHS.has(`/${firstSegment}`);
}

/** Shared noindex robots metadata object */
export const NOINDEX_ROBOTS: Metadata['robots'] = {
  index: false,
  follow: true,
  googleBot: {
    index: false,
    follow: true,
  },
};

/**
 * Build canonical + bidirectional hreflang alternates for a given path
 * (without locale prefix). Use `''` for the homepage (`/[locale]`).
 */
export function buildAlternates(
  locale: string,
  pathWithoutLocale: string,
): Metadata['alternates'] {
  const cleanPath = pathWithoutLocale.replace(/\/+$/, '');
  const lang = locale === 'en' ? 'en' : 'ar';
  return {
    canonical: `${BASE_URL}/${lang}${cleanPath}`,
    languages: {
      'ar-EG': `${BASE_URL}/ar${cleanPath}`,
      'en-EG': `${BASE_URL}/en${cleanPath}`,
      'x-default': `${BASE_URL}/ar${cleanPath}`,
    },
  };
}

export const EGYPT_SHIPPING_SERVICE_ID = `${BASE_URL}#egypt_standard_shipping`;

const EGYPT_COUNTRY_CODE = 'EG';
const EGYPT_CURRENCY = 'EGP';
const EGYPT_STANDARD_SHIPPING_FEE = 50;
const EGYPT_FREE_SHIPPING_THRESHOLD = 2000;

const EGYPT_HANDLING_DAYS = [
  'https://schema.org/Sunday',
  'https://schema.org/Monday',
  'https://schema.org/Tuesday',
  'https://schema.org/Wednesday',
  'https://schema.org/Thursday',
];

const EGYPT_TRANSIT_DAYS = [
  'https://schema.org/Saturday',
  ...EGYPT_HANDLING_DAYS,
];

function buildEgyptShippingCondition({
  minOrderValue,
  maxOrderValue,
  rate,
}: {
  minOrderValue: number;
  maxOrderValue?: number;
  rate: number;
}) {
  return {
    '@type': 'ShippingConditions',
    shippingOrigin: {
      '@type': 'DefinedRegion',
      addressCountry: EGYPT_COUNTRY_CODE,
    },
    shippingDestination: {
      '@type': 'DefinedRegion',
      addressCountry: EGYPT_COUNTRY_CODE,
    },
    orderValue: {
      '@type': 'MonetaryAmount',
      minValue: minOrderValue,
      ...(maxOrderValue !== undefined ? { maxValue: maxOrderValue } : {}),
      currency: EGYPT_CURRENCY,
    },
    shippingRate: {
      '@type': 'MonetaryAmount',
      value: rate,
      currency: EGYPT_CURRENCY,
    },
    transitTime: {
      '@type': 'ServicePeriod',
      businessDays: EGYPT_TRANSIT_DAYS,
      duration: {
        '@type': 'QuantitativeValue',
        minValue: 1,
        maxValue: 5,
        unitCode: 'DAY',
      },
    },
  };
}

function buildEgyptShippingService() {
  return {
    '@type': 'ShippingService',
    '@id': EGYPT_SHIPPING_SERVICE_ID,
    name: 'Standard Shipping (Egypt Only)',
    description:
      'Standard courier delivery within Egypt only: 50 EGP for orders under 2,000 EGP, free shipping for orders of 2,000 EGP or more. Handling in 0–1 business days (Sun–Thu); transit in 1–5 business days (Sat–Thu).',
    fulfillmentType: 'https://schema.org/FulfillmentTypeDelivery',
    handlingTime: {
      '@type': 'ServicePeriod',
      businessDays: EGYPT_HANDLING_DAYS,
      duration: {
        '@type': 'QuantitativeValue',
        minValue: 0,
        maxValue: 1,
        unitCode: 'DAY',
      },
    },
    shippingConditions: [
      buildEgyptShippingCondition({
        minOrderValue: 0,
        maxOrderValue: EGYPT_FREE_SHIPPING_THRESHOLD - 0.01,
        rate: EGYPT_STANDARD_SHIPPING_FEE,
      }),
      buildEgyptShippingCondition({
        minOrderValue: EGYPT_FREE_SHIPPING_THRESHOLD,
        rate: 0,
      }),
    ],
  };
}

/**
 * Builds an OfferShippingDetails reference pointing to the organization-wide
 * Egypt-only ShippingService via `@id` per Google Merchant Listing guidelines.
 */
export function buildOfferShippingDetails() {
  return {
    '@type': 'OfferShippingDetails',
    hasShippingService: {
      '@id': EGYPT_SHIPPING_SERVICE_ID,
    },
  };
}

/**
 * Builds the site-wide schema.org/Organization JSON-LD object with social `sameAs`,
 * contact metadata, and the standard Egypt-only `ShippingService` policy.
 */
export function buildOrganizationJsonLd(settings: SiteSettings) {
  const sameAs = [settings.facebook, settings.instagram, settings.tiktok].filter(
    (url): url is string => Boolean(url),
  );
  const digits = settings.mobile?.replace(/\D/g, '') || '';
  const telephone = digits
    ? digits.startsWith('0')
      ? `+2${digits}`
      : `+${digits}`
    : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${BASE_URL}#organization`,
    name: 'Safsafah',
    alternateName: 'صفصافة',
    url: BASE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${BASE_URL}/safsafah-logo1.png`,
    },
    ...(sameAs.length ? { sameAs } : {}),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      ...(settings.email ? { email: settings.email } : {}),
      ...(telephone ? { telephone } : {}),
      areaServed: EGYPT_COUNTRY_CODE,
      availableLanguage: ['Arabic', 'English'],
    },
    areaServed: {
      '@type': 'Country',
      name: 'Egypt',
    },
    hasShippingService: buildEgyptShippingService(),
  };
}
