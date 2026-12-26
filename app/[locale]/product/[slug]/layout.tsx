import { notFound } from 'next/navigation';
import { ApiException } from '@/lib/api';
import { getProductBySlugServer } from '@/lib/api/server/product';
import { redirectToCanonicalSlug } from '@/lib/redirect-canonical';
import { requestSearchParams } from '@/lib/request-search';

/*
 * These checks live in the layout, above loading.tsx: once the skeleton has started streaming the
 * status is already 200, so a 404 or a redirect from the page would not reach Google. The page
 * repeats them for navigations that keep this layout.
 */
export default async function ProductLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  let product;
  try {
    product = await getProductBySlugServer(slug);
  } catch (err) {
    if (err instanceof ApiException && (err.statusCode === 404 || err.statusCode === 422)) notFound();
    // Any other failure is the page's to report.
    return children;
  }
  if (!product) notFound();

  redirectToCanonicalSlug({
    locale,
    section: 'product',
    requestedSlug: slug,
    canonicalSlug: locale === 'en' ? product.slugEn : product.slugAr,
    searchParams: await requestSearchParams(),
  });

  return children;
}
