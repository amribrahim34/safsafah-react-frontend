import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { buildAlternates, NOINDEX_ROBOTS } from '@/lib/seo';
import CatalogClient from './_components/CatalogClient';
import { validateCatalogRequest, type RawSearchParams } from './_lib/validateCatalogParams';
import { getFixedT } from '@/lib/i18n-helpers';

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({
  params,
  searchParams,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const resolvedSearchParams = await searchParams;
  const hasFilters = Object.keys(resolvedSearchParams).length > 0;
  const t = getFixedT(locale, 'catalog');

  const title =t('catalogPage.shopAllProducts');
  const description =t('catalogPage.browseAllSkincareAndBeauty');

  if (hasFilters) {
    const isValid = await validateCatalogRequest(JSON.stringify(resolvedSearchParams));
    if (!isValid) {
      notFound();
    }
  }

  return {
    title,
    description,
    alternates: buildAlternates(locale, '/catalog'),
    robots: NOINDEX_ROBOTS,
  };
}

export default async function CatalogPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;

  if (Object.keys(resolvedSearchParams).length > 0) {
    const isValid = await validateCatalogRequest(JSON.stringify(resolvedSearchParams));
    if (!isValid) {
      notFound();
    }
  }

  return <CatalogClient />;
}
