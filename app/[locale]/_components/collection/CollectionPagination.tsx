import Link from 'next/link';
import { pagePath, paginationItems } from '@/lib/pagination';
import { getFixedT } from '@/lib/i18n-helpers';

interface CollectionPaginationProps {
  basePath: string;
  page: number;
  totalPages: number;
  locale: string;
}

/**
 * Plain links to every page of a collection. Infinite scroll loads more products for
 * visitors, but crawlers only follow <a href>, so this is what makes pages 2+ discoverable.
 */
export default function CollectionPagination({ basePath, page, totalPages, locale }: CollectionPaginationProps) {
  if (totalPages <= 1) return null;

  const t = getFixedT(locale, 'catalog');
  const items = paginationItems(page, totalPages);
  const linkClass =
    'inline-flex h-10 min-w-10 items-center justify-center rounded-lg border border-neutral-200 px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-50';

  return (
    <nav aria-label={t('collectionPagination.pagination')} className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link href={pagePath(basePath, page - 1)} rel="prev" className={linkClass}>
          {t('collectionPagination.previous')}
        </Link>
      )}

      {items.map((item, index) =>
        item === 'gap' ? (
          <span key={`gap-${index}`} aria-hidden="true" className="px-1 text-neutral-400">
            …
          </span>
        ) : item === page ? (
          <span
            key={item}
            aria-current="page"
            className="inline-flex h-10 min-w-10 items-center justify-center rounded-lg bg-neutral-900 px-3 text-sm font-semibold text-white"
          >
            {item}
          </span>
        ) : (
          <Link key={item} href={pagePath(basePath, item)} className={linkClass}>
            {item}
          </Link>
        ),
      )}

      {page < totalPages && (
        <Link href={pagePath(basePath, page + 1)} rel="next" className={linkClass}>
          {t('collectionPagination.next')}
        </Link>
      )}
    </nav>
  );
}
