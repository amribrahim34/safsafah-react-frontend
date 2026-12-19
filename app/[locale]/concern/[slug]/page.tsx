import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getConcernDetailServer,
  getRoutinesListServer,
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

  const result = await getConcernDetailServer(slug);

  if (result.status === 'not_found') {
    notFound();
  }
  if (result.status === 'error') {
    throw new Error(`Failed to fetch skin concern metadata for slug "${slug}"`);
  }

  return buildSeoLandingMetadata({
    kind: 'concern',
    entity: result.data.entity,
    products: result.data.products,
    locale: lang,
    slug,
  });
}

export default async function ConcernDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const lang: 'ar' | 'en' = locale === 'en' ? 'en' : 'ar';

  const [detailResult, settings] = await Promise.all([
    getConcernDetailServer(slug),
    getSettingsServer(),
  ]);

  if (detailResult.status === 'not_found') {
    notFound();
  }
  if (detailResult.status === 'error') {
    throw new Error(`Failed to fetch skin concern page for slug "${slug}"`);
  }

  const { entity, products, total } = detailResult.data;
  const canonicalSlug = resolveSeoLandingSlug(entity, lang, slug);
  redirectToCanonicalSlug({ locale, section: 'concern', requestedSlug: slug, canonicalSlug });

  // A few routines for this concern. A failing routines API just leaves the strip out.
  const routinesResult = await getRoutinesListServer({ skinConcernIds: [entity.id], limit: 3 });
  const routines = routinesResult.status === 'ok' ? routinesResult.data : [];

  return (
    <SeoLandingPageView
      kind="concern"
      entity={entity}
      products={products}
      total={total}
      locale={lang}
      canonicalSlug={canonicalSlug}
      settings={settings}
      routines={routines}
    />
  );
}
