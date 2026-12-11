import type { Metadata } from 'next';
import { buildNoIndexMetadata } from '@/lib/seo';
import { COLLABORATE_APPLY_PATH, getCollaboratorPortalCopy } from '@/lib/collaborate';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    ...buildNoIndexMetadata(locale, COLLABORATE_APPLY_PATH),
    title: getCollaboratorPortalCopy(locale).apply.metaTitle,
  };
}

export default function ApplyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
