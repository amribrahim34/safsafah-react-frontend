import { notFound } from 'next/navigation';
import { getCategoryDetailServer, COLLECTION_PAGE_SIZE } from '@/lib/api/server';
import { checkCollectionUrl } from '@/app/[locale]/_lib/checkCollectionUrl';

export default async function CategoryLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const result = await getCategoryDetailServer(slug, 1, COLLECTION_PAGE_SIZE);
  if (result.status === 'not_found') notFound();
  // Any other failure is the page's to report.
  if (result.status === 'ok') {
    await checkCollectionUrl({
      locale,
      section: 'category',
      requestedSlug: slug,
      canonicalSlug: result.data.category.slug,
      total: result.data.total,
    });
  }
  return children;
}
