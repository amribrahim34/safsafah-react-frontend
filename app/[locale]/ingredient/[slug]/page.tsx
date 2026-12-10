import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getIngredientDetailServer,
  getSettingsServer,
  resolveSeoLandingSlug,
} from '@/lib/api/server';
import { buildSeoLandingMetadata } from '@/app/[locale]/_lib/seoLandingMetadata';
import SeoLandingPageView from '@/app/[locale]/_components/seo-landing/SeoLandingPageView';
import { redirectToCanonicalSlug } from '@/lib/redirect-canonical';

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const lang = locale === 'en' ? 'en' : 'ar';

  const result = await getIngredientDetailServer(slug);

  if (result.status === 'not_found') {
    notFound();
  }
  if (result.status === 'error') {
    throw new Error(`Failed to fetch active ingredient metadata for slug "${slug}"`);
  }

  return buildSeoLandingMetadata({
    kind: 'ingredient',
    entity: result.data.entity,
    products: result.data.products,
    locale: lang,
    slug,
  });
}

export default async function IngredientDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const lang: 'ar' | 'en' = locale === 'en' ? 'en' : 'ar';

  const [detailResult, settings] = await Promise.all([
    getIngredientDetailServer(slug),
    getSettingsServer(),
  ]);

  if (detailResult.status === 'not_found') {
    notFound();
  }
  if (detailResult.status === 'error') {
    throw new Error(`Failed to fetch active ingredient page for slug "${slug}"`);
  }

  const { entity, products, total } = detailResult.data;
  const canonicalSlug = resolveSeoLandingSlug(entity, lang, slug);
  redirectToCanonicalSlug({ locale, section: 'ingredient', requestedSlug: slug, canonicalSlug });

  return (
    <SeoLandingPageView
      kind="ingredient"
      entity={entity}
      products={products}
      total={total}
      locale={lang}
      canonicalSlug={canonicalSlug}
      settings={settings}
    />
  );
}
