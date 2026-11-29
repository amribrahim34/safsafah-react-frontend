import Link from 'next/link';
import { BRAND } from '@/content/brand';

interface BlogPaginationProps {
  currentPage: number;
  lastPage: number;
  locale: string;
  buildPageHref: (page: number) => string;
  labels: {
    previous: string;
    next: string;
    paginationLabel: string;
  };
}

function getVisiblePages(currentPage: number, lastPage: number): Array<number | 'ellipsis'> {
  if (lastPage <= 7) {
    return Array.from({ length: lastPage }, (_, i) => i + 1);
  }

  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(lastPage - 1, currentPage + 1);

  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < lastPage - 1) pages.push('ellipsis');

  pages.push(lastPage);
  return pages;
}

export default function BlogPagination({
  currentPage,
  lastPage,
  locale,
  buildPageHref,
  labels,
}: BlogPaginationProps) {
  if (lastPage <= 1) return null;

  const isRTL = locale === 'ar';
  const pages = getVisiblePages(currentPage, lastPage);

  return (
    <nav
      aria-label={labels.paginationLabel}
      className="mt-12 flex items-center justify-center gap-2 flex-wrap"
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {currentPage > 1 ? (
        <Link
          href={buildPageHref(currentPage - 1)}
          rel="prev"
          className="px-4 py-2 rounded-xl border border-neutral-200 bg-white text-sm font-medium text-neutral-700 hover:border-brand hover:text-brand transition-colors"
        >
          {labels.previous}
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="px-4 py-2 rounded-xl border border-neutral-100 bg-white/60 text-sm font-medium text-neutral-300 cursor-not-allowed"
        >
          {labels.previous}
        </span>
      )}

      {pages.map((item, idx) =>
        item === 'ellipsis' ? (
          <span key={`ellipsis-${idx}`} className="px-2 py-2 text-sm text-neutral-400">
            …
          </span>
        ) : item === currentPage ? (
          <span
            key={item}
            aria-current="page"
            className="min-w-[40px] h-10 px-3 rounded-xl flex items-center justify-center text-sm font-semibold text-white"
            style={{ backgroundColor: BRAND.primary }}
          >
            {item}
          </span>
        ) : (
          <Link
            key={item}
            href={buildPageHref(item)}
            className="min-w-[40px] h-10 px-3 rounded-xl border border-neutral-200 bg-white flex items-center justify-center text-sm font-medium text-neutral-700 hover:border-brand hover:text-brand transition-colors"
          >
            {item}
          </Link>
        ),
      )}

      {currentPage < lastPage ? (
        <Link
          href={buildPageHref(currentPage + 1)}
          rel="next"
          className="px-4 py-2 rounded-xl border border-neutral-200 bg-white text-sm font-medium text-neutral-700 hover:border-brand hover:text-brand transition-colors"
        >
          {labels.next}
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="px-4 py-2 rounded-xl border border-neutral-100 bg-white/60 text-sm font-medium text-neutral-300 cursor-not-allowed"
        >
          {labels.next}
        </span>
      )}
    </nav>
  );
}
