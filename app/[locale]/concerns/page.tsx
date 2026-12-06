import type { Metadata } from 'next';
import {
  getSettingsServer,
  getSkinConcernsListServer,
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

  const res = await getSkinConcernsListServer({ cache: 'no-store' });
  const items = res.status === 'ok' ? res.data : [];
  const hasItems = items.some(
    (item) => item.isIndexable && Boolean(resolveSeoLandingSlug(item, lang)),
  );

  return buildSeoLandingHubMetadata({
    kind: 'concern',
    locale: lang,
    hasItems,
  });
}

export default async function ConcernsHubPage({ params }: PageProps) {
  const { locale } = await params;
  const lang: 'ar' | 'en' = locale === 'en' ? 'en' : 'ar';

  const [listResult, settings] = await Promise.all([
    getSkinConcernsListServer({ cache: 'no-store' }),
    getSettingsServer(),
  ]);

  if (listResult.status === 'error') {
    throw new Error('Failed to fetch skin concerns directory');
  }

  const items = listResult.status === 'ok' ? listResult.data : [];

  return (
    <SeoLandingHubView
      kind="concern"
      items={items}
      locale={lang}
      settings={settings}
    />
  );
}
