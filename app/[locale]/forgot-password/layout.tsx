import type { Metadata } from 'next';
import { buildNoIndexMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildNoIndexMetadata(locale, '/forgot-password');
}

export default function NoIndexLayout({ children }: { children: React.ReactNode }) {
  return children;
}
