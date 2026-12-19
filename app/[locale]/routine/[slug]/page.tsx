import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getRoutineDetailServer, getSettingsServer } from '@/lib/api/server';
import { buildRoutineMetadata } from '@/app/[locale]/_lib/routineMetadata';
import RoutinePageView from '@/app/[locale]/_components/routine/RoutinePageView';
import { redirectToCanonicalSlug } from '@/lib/redirect-canonical';
import { routineSlug } from '@/lib/routines';

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;

  const result = await getRoutineDetailServer(slug);
  if (result.status === 'not_found') notFound();
  if (result.status === 'error') {
    throw new Error(`Failed to fetch routine metadata for slug "${slug}"`);
  }

  return buildRoutineMetadata({ routine: result.data, locale, slug });
}

export default async function RoutineDetailPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const lang: 'ar' | 'en' = locale === 'en' ? 'en' : 'ar';

  const [result, settings] = await Promise.all([getRoutineDetailServer(slug), getSettingsServer()]);

  if (result.status === 'not_found') notFound();
  if (result.status === 'error') {
    throw new Error(`Failed to fetch routine page for slug "${slug}"`);
  }

  const routine = result.data;
  const canonicalSlug = routineSlug(routine, lang) || slug;
  redirectToCanonicalSlug({ locale, section: 'routine', requestedSlug: slug, canonicalSlug });

  return <RoutinePageView routine={routine} locale={lang} canonicalSlug={canonicalSlug} settings={settings} />;
}
