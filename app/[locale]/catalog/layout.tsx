import { notFound } from 'next/navigation';
import { requestSearchParams } from '@/lib/request-search';
import { validateCatalogRequest } from './_lib/validateCatalogParams';

/*
 * These checks live in the layout, above loading.tsx: once the skeleton has started streaming the
 * status is already 200, so a 404 or a redirect from the page would not reach Google. The page
 * repeats them for navigations that keep this layout.
 */
export default async function CatalogLayout({ children }: { children: React.ReactNode }) {
  const searchParams = await requestSearchParams();
  if (Object.keys(searchParams).length > 0 && !(await validateCatalogRequest(JSON.stringify(searchParams)))) {
    notFound();
  }
  return children;
}
