import { buildOrganizationJsonLd } from '@/lib/seo';
import type { SiteSettings } from '@/lib/api/services/settings.service';
import type { NormalizedFaqEntry } from '@/types/api/collection.types';
import type { Product } from '@/types/models/product';
import { stripHtmlTags } from '@/lib/api/server/collections';
import { intlLocaleFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

export interface CollectionBreadcrumbNode {
  label: string;
  href?: string;
}

interface BuildCollectionJsonLdOptions {
  name: string;
  description: string;
  locale: string;
  pathWithoutLocale: string;
  breadcrumbs: CollectionBreadcrumbNode[];
  products: Product[];
  faq?: NormalizedFaqEntry[];
  settings: SiteSettings;
}

/**
 * Builds schema.org JSON-LD (@graph) for category, brand, and brands-hub collection pages.
 * Reuses buildOrganizationJsonLd from lib/seo.ts for the @id reference without emitting
 * a duplicate Organization node (LocaleLayout already emits the site-wide Organization node).
 */
export function buildCollectionJsonLd({
  name,
  description,
  locale,
  pathWithoutLocale,
  breadcrumbs,
  products,
  faq = [],
  settings,
}: BuildCollectionJsonLdOptions): Record<string, unknown> {
  const lang = locale === 'en' ? 'en' : 'ar';
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'catalog');
  const cleanPath = pathWithoutLocale.replace(/\/+$/, '');
  const pageUrl = `${BASE_URL}/${lang}${cleanPath}`;
  const websiteId = `${BASE_URL}#website`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const itemListId = `${pageUrl}#itemlist`;

  // Reuse Organization @id from lib/seo.ts without emitting a second Organization node.
  const organizationNode = buildOrganizationJsonLd(settings);
  const organizationId = organizationNode['@id'] as string;

  const breadcrumbList = {
    '@type': 'BreadcrumbList',
    '@id': breadcrumbId,
    itemListElement: breadcrumbs.map((crumb, index) => {
      const itemUrl = crumb.href
        ? crumb.href.startsWith('http')
          ? crumb.href
          : `${BASE_URL}${crumb.href.startsWith('/') ? '' : '/'}${crumb.href}`
        : pageUrl;

      return {
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.label,
        item: itemUrl,
      };
    }),
  };

  const itemList = {
    '@type': 'ItemList',
    '@id': itemListId,
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => {
      const productSlug =
        (isAr ? product.slugAr : product.slugEn)?.trim() || String(product.id);
      const productName =
        (isAr ? product.nameAr : product.nameEn)?.trim() ||
        product.nameEn ||
        product.nameAr;

      return {
        '@type': 'ListItem',
        position: index + 1,
        url: `${BASE_URL}/${lang}/product/${productSlug}`,
        name: productName,
      };
    }),
  };

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: BASE_URL,
      name: t('buildCollectionJsonLd.safsafah'),
      inLanguage: intlLocaleFor(isAr),
      publisher: { '@id': organizationId },
    },
    {
      '@type': 'CollectionPage',
      '@id': `${pageUrl}#webpage`,
      name,
      description,
      url: pageUrl,
      inLanguage: intlLocaleFor(isAr),
      isPartOf: { '@id': websiteId },
      breadcrumb: { '@id': breadcrumbId },
      mainEntity: { '@id': itemListId },
    },
    breadcrumbList,
    itemList,
  ];

  if (faq.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faq.map((entry) => ({
        '@type': 'Question',
        name: stripHtmlTags(entry.question),
        acceptedAnswer: {
          '@type': 'Answer',
          text: entry.answer.trim(),
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
