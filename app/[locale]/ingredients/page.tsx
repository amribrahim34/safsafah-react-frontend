import type { Metadata } from 'next';
import {
  getActiveIngredientsListServer,
  getSettingsServer,
  resolveSeoLandingSlug,
} from '@/lib/api/server';
import { buildSeoLandingHubMetadata } from '@/app/[locale]/_lib/seoLandingMetadata';
import SeoLandingHubView from '@/app/[locale]/_components/seo-landing/SeoLandingHubView';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const lang: 'ar' | 'en' = locale === 'en' ? 'en' : 'ar';

  const res = await getActiveIngredientsListServer({ cache: 'no-store' });
  const items = res.status === 'ok' ? res.data : [];
  const hasItems = items.some(
    (item) => item.isIndexable && Boolean(resolveSeoLandingSlug(item, lang)),
  );

  return buildSeoLandingHubMetadata({
    kind: 'ingredient',
    locale: lang,
    hasItems,
  });
}

export default async function IngredientsHubPage({ params }: PageProps) {
  const { locale } = await params;
  const lang: 'ar' | 'en' = locale === 'en' ? 'en' : 'ar';

  const [listResult, settings] = await Promise.all([
    getActiveIngredientsListServer({ cache: 'no-store' }),
    getSettingsServer(),
  ]);

  if (listResult.status === 'error') {
    throw new Error('Failed to fetch active ingredients directory');
  }

  const items = listResult.status === 'ok' ? listResult.data : [];

  return (
    <SeoLandingHubView
      kind="ingredient"
      items={items}
      locale={lang}
      settings={settings}
    />
  );
}
