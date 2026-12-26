import { notFound } from 'next/navigation';
import { redirectToCanonicalSlug } from '@/lib/redirect-canonical';
import { requestSearchParams } from '@/lib/request-search';
import { parsePageParam, totalPages } from '@/lib/pagination';
import { COLLECTION_PAGE_SIZE, hasActiveCollectionModifiers, parseCollectionQueryState } from '@/lib/api/server';

/*
 * These checks live in the layout, above loading.tsx: once the skeleton has started streaming the
 * status is already 200, so a 404 or a redirect from the page would not reach Google. The page
 * repeats them for navigations that keep this layout.
 */
export async function checkCollectionUrl({
  locale,
  section,
  requestedSlug,
  canonicalSlug,
  total,
}: {
  locale: string;
  section: 'brand' | 'category';
  requestedSlug: string;
  canonicalSlug?: string | null;
  total: number;
}): Promise<void> {
  const searchParams = await requestSearchParams();
  redirectToCanonicalSlug({ locale, section, requestedSlug, canonicalSlug, searchParams });

  const filtered = hasActiveCollectionModifiers(parseCollectionQueryState(searchParams));
  const page = filtered ? 1 : parsePageParam(searchParams.page);
  if (page > totalPages(total, COLLECTION_PAGE_SIZE)) notFound();
}
