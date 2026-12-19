import { buildOrganizationJsonLd, stripHtmlAndDecodeEntities } from '@/lib/seo';
import { isProductInStock } from '@/lib/api/server/seo-landings';
import type { SiteSettings } from '@/lib/api/services/settings.service';
import type { BreadcrumbItem } from '@/components/ui/Breadcrumbs';
import type { NormalizedSeoFaq } from '@/types/api/seo-landing.types';
import type { Product } from '@/types/models/product';
import { inLanguageFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

function toAbsoluteUrl(url: string): string {
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  return `${BASE_URL}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
}

export function buildSeoLandingJsonLd({
  name,
  description,
  locale,
  pathWithoutLocale,
  breadcrumbs,
  products,
  faqs,
  settings,
}: {
  name: string;
  description: string;
  locale: string;
  pathWithoutLocale: string;
  breadcrumbs: BreadcrumbItem[];
  products: Product[];
  faqs: NormalizedSeoFaq[];
  settings: SiteSettings;
}): Record<string, unknown> {
  const lang = locale === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'seoLanding');
  const cleanPath = pathWithoutLocale.replace(/\/+$/, '');
  const pageUrl = `${BASE_URL}/${lang}${cleanPath}`;
  const websiteId = `${BASE_URL}#website`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const itemListId = `${pageUrl}#itemlist`;

  const organizationId = buildOrganizationJsonLd(settings)['@id'] as string;

  const breadcrumbList = {
    '@type': 'BreadcrumbList',
    '@id': breadcrumbId,
    itemListElement: breadcrumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.label,
      item: crumb.href
        ? crumb.href.startsWith('http')
          ? crumb.href
          : `${BASE_URL}${crumb.href.startsWith('/') ? '' : '/'}${crumb.href}`
        : pageUrl,
    })),
  };

  const itemList = {
    '@type': 'ItemList',
    '@id': itemListId,
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => {
      const productSlug =
        (isAr ? product.slugAr : product.slugEn)?.trim() ||
        (isAr ? product.slugEn : product.slugAr)?.trim() ||
        String(product.id);
      const productName =
        (isAr ? product.nameAr : product.nameEn)?.trim() ||
        product.nameEn ||
        product.nameAr;
      const productUrl = `${BASE_URL}/${lang}/product/${productSlug}`;
      const price = Number(product.finalPrice ?? product.price ?? 0);
      const availability = isProductInStock(product)
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock';
      const imageUrl = product.image?.trim()
        ? toAbsoluteUrl(product.image)
        : undefined;

      return {
        '@type': 'ListItem',
        position: index + 1,
        url: productUrl,
        name: productName,
        item: {
          '@type': 'Product',
          name: productName,
          url: productUrl,
          ...(imageUrl ? { image: imageUrl } : {}),
          offers: {
            '@type': 'Offer',
            priceCurrency: 'EGP',
            price,
            availability,
          },
        },
      };
    }),
  };

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: BASE_URL,
      name: t('buildSeoLandingJsonLd.safsafah'),
      inLanguage: inLanguageFor(isAr),
      publisher: { '@id': organizationId },
    },
    {
      '@type': 'CollectionPage',
      '@id': `${pageUrl}#webpage`,
      name,
      description,
      url: pageUrl,
      inLanguage: inLanguageFor(isAr),
      isPartOf: { '@id': websiteId },
      breadcrumb: { '@id': breadcrumbId },
      mainEntity: { '@id': itemListId },
    },
    breadcrumbList,
    itemList,
  ];

  if (faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faqs.map((entry) => ({
        '@type': 'Question',
        name: stripHtmlAndDecodeEntities(entry.question),
        acceptedAnswer: {
          '@type': 'Answer',
          text: stripHtmlAndDecodeEntities(entry.answer),
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function buildSeoLandingHubJsonLd({
  name,
  description,
  locale,
  routePath,
  breadcrumbs,
  items,
  settings,
}: {
  name: string;
  description: string;
  locale: string;
  routePath: '/ingredients' | '/concerns' | '/routines';
  breadcrumbs: BreadcrumbItem[];
  items: Array<{ name: string; href: string }>;
  settings: SiteSettings;
}): Record<string, unknown> {
  const lang = locale === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'seoLanding');
  const pageUrl = `${BASE_URL}/${lang}${routePath}`;
  const websiteId = `${BASE_URL}#website`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const itemListId = `${pageUrl}#itemlist`;
  const organizationId = buildOrganizationJsonLd(settings)['@id'] as string;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: BASE_URL,
        name: t('buildSeoLandingJsonLd.safsafah'),
        inLanguage: inLanguageFor(isAr),
        publisher: { '@id': organizationId },
      },
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#webpage`,
        name,
        description,
        url: pageUrl,
        inLanguage: inLanguageFor(isAr),
        isPartOf: { '@id': websiteId },
        breadcrumb: { '@id': breadcrumbId },
        mainEntity: { '@id': itemListId },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': breadcrumbId,
        itemListElement: breadcrumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.label,
          item: crumb.href ? `${BASE_URL}${crumb.href}` : pageUrl,
        })),
      },
      {
        '@type': 'ItemList',
        '@id': itemListId,
        numberOfItems: items.length,
        itemListElement: items.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: `${BASE_URL}${item.href}`,
          name: item.name,
        })),
      },
    ],
  };
}
