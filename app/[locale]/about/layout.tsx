import type { Metadata } from 'next';
import { buildAlternates } from '@/lib/seo';
import { getFixedT } from '@/lib/i18n-helpers';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getFixedT(locale, 'common');
  return {
    title: { absolute: t('aboutLayout.metaTitle') },
    description: t('aboutLayout.learnAboutSafsafahAndHow'),
    alternates: buildAlternates(locale, '/about'),
  };
}

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
