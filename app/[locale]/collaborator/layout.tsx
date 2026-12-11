import type { Metadata } from 'next';
import { buildNoIndexMetadata } from '@/lib/seo';
import { COLLABORATOR_DASHBOARD_PATH, getCollaboratorPortalCopy } from '@/lib/collaborate';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    ...buildNoIndexMetadata(locale, COLLABORATOR_DASHBOARD_PATH),
    title: getCollaboratorPortalCopy(locale).dashboard.metaTitle,
  };
}

export default function CollaboratorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
