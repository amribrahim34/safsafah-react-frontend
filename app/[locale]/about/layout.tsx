import type { Metadata } from 'next';
import { buildAlternates, NOINDEX_ROBOTS } from '@/lib/seo';
import { getFixedT } from '@/lib/i18n-helpers';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getFixedT(locale, 'common');
  return {
    title: t('aboutLayout.aboutSafsafah'),
    description: t('aboutLayout.learnAboutSafsafahAndHow'),
    alternates: buildAlternates(locale, '/about'),
    robots: NOINDEX_ROBOTS,
  };
}

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
