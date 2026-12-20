import type { Metadata } from 'next';
import type { SiteSettings } from '@/lib/api/services/settings.service';
import { buildReturnPolicy } from './return-policy';
import { HANDLING_DAYS, TRANSIT_DAYS, TOTAL_DELIVERY_DAYS } from './shipping-times';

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
  '/forgot-password',
  '/reset-password',
  '/account',
  '/addresses',
  '/orders',
  '/wallet-payment',
  '/quize',
  '/skin-quiz',
  '/tetra-glow',
  '/catalog',
  '/contact',
  '/about',
  '/collaborator',
]);

/**
 * Returns `true` when the given pathname (without locale prefix) should carry
 * `noindex, follow` robots directives.
 *
 * Matches any route whose first path segment is listed in `NOINDEX_PATHS`.
 */
export function shouldNoIndex(pathnameWithoutLocale: string): boolean {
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

/** Shared indexable robots metadata object */
export const INDEX_ROBOTS: Metadata['robots'] = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    'max-snippet': -1,
    'max-image-preview': 'large',
    'max-video-preview': -1,
  },
};

/**
 * Normalizes a route slug that may already be percent-encoded by Next.js
 * App Router before encoding it once for downstream API requests.
 */
export function encodeSlugSegment(slug: string): string {
  let decoded = slug;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    decoded = slug;
  }
  return encodeURIComponent(decoded);
}

const HTML_ENTITY_MAP: Record<string, string> = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  ndash: '–',
  mdash: '—',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  bull: '•',
  hellip: '…',
  copy: '©',
  reg: '®',
  trade: '™',
  deg: '°',
  times: '×',
  divide: '÷',
  plusmn: '±',
  laquo: '«',
  raquo: '»',
  middot: '·',
  frac12: '½',
  frac14: '¼',
  frac34: '¾',
  lrm: '',
  rlm: '',
  zwnj: '',
  zwj: '',
  shy: '',
};

/**
 * Strips HTML tags and decodes named/numeric HTML entities into clean plain text.
 */
export function stripHtmlAndDecodeEntities(raw?: string | null): string {
  if (!raw) return '';

  const withoutTags = raw
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>?/gm, ' ');

  const decoded = withoutTags.replace(
    /&(?:#(\d+)|#x([0-9a-fA-F]+)|([a-zA-Z][a-zA-Z0-9]*));/g,
    (match, dec: string | undefined, hex: string | undefined, named: string | undefined) => {
      if (dec) {
        const code = Number.parseInt(dec, 10);
        if (Number.isFinite(code) && code > 0 && code <= 0x10ffff) {
          return code === 160 ? ' ' : String.fromCodePoint(code);
        }
        return match;
      }
      if (hex) {
        const code = Number.parseInt(hex, 16);
        if (Number.isFinite(code) && code > 0 && code <= 0x10ffff) {
          return code === 160 ? ' ' : String.fromCodePoint(code);
        }
        return match;
      }
      if (named) {
        const key = named.toLowerCase();
        if (key in HTML_ENTITY_MAP) {
          return HTML_ENTITY_MAP[key];
        }
      }
      return match;
    },
  );

  return decoded
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Builds noindex metadata with canonical & hreflang alternates for utility pages.
 */
export function buildNoIndexMetadata(
  locale: string,
  pathWithoutLocale: string,
): Metadata {
  return {
    alternates: buildAlternates(locale, pathWithoutLocale),
    robots: NOINDEX_ROBOTS,
  };
}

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
        minValue: TRANSIT_DAYS.min,
        maxValue: TRANSIT_DAYS.max,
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
      `Standard courier delivery within Egypt only: 50 EGP for orders under 2,000 EGP, free shipping for orders of 2,000 EGP or more. Orders are processed in ${HANDLING_DAYS.min}–${HANDLING_DAYS.max} business days (Sun–Thu) and delivered in ${TRANSIT_DAYS.min}–${TRANSIT_DAYS.max} days (Sat–Thu), ${TOTAL_DELIVERY_DAYS.min}–${TOTAL_DELIVERY_DAYS.max} days in total.`,
    fulfillmentType: 'https://schema.org/FulfillmentTypeDelivery',
    handlingTime: {
      '@type': 'ServicePeriod',
      businessDays: EGYPT_HANDLING_DAYS,
      duration: {
        '@type': 'QuantitativeValue',
        minValue: HANDLING_DAYS.min,
        maxValue: HANDLING_DAYS.max,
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
    // OnlineStore is the schema.org subtype of Organization for a web shop; Google's example for
    // shipping and return policies uses it.
    '@type': 'OnlineStore',
    '@id': `${BASE_URL}#organization`,
    name: 'Safsafah',
    alternateName: 'صفصافة',
    url: BASE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${BASE_URL}/safsafah-logo1.png`,
    },
    ...(sameAs.length ? { sameAs } : {}),
    // Top-level contact fields so agents that don't walk into contactPoint still find them.
    ...(settings.email ? { email: settings.email } : {}),
    ...(telephone ? { telephone } : {}),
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
    hasMerchantReturnPolicy: buildReturnPolicy(),
  };
}

/**
 * Builds the site-wide schema.org/WebSite JSON-LD node, linked to the organization via `@id`,
 * with a SearchAction pointing at the catalog search.
 */
export function buildWebSiteJsonLd(locale: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${BASE_URL}#website`,
    name: 'Safsafah',
    alternateName: 'صفصافة',
    url: BASE_URL,
    inLanguage: ['ar', 'en'],
    publisher: { '@id': `${BASE_URL}#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${BASE_URL}/${locale === 'en' ? 'en' : 'ar'}/catalog?searchQuery={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}
