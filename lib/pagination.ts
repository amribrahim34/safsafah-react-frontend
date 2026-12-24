/**
 * Pure pagination helpers for category and brand pages. No framework imports, so they run
 * in plain Node tests.
 *
 * Each page is its own crawlable URL (?page=n) with a self-referencing canonical, linked by
 * plain <a href>. Visitors still get infinite scroll on top of it.
 */

/** Hard cap so ?page=999999999 cannot trigger absurd work. */
export const MAX_PAGE = 500;

/** Reads ?page=. Anything that is not a positive whole number means page 1. */
export function parsePageParam(raw: string | string[] | undefined): number {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || !/^\d{1,6}$/.test(value)) return 1;
  const page = Number(value);
  return page >= 1 ? Math.min(page, MAX_PAGE) : 1;
}

export function totalPages(total: number, pageSize: number): number {
  if (!Number.isFinite(total) || total <= 0 || pageSize <= 0) return 1;
  return Math.ceil(total / pageSize);
}

/** URL of one page. Page 1 is the clean base URL, so ?page=1 never exists as a second URL. */
export function pagePath(basePath: string, page: number): string {
  return page <= 1 ? basePath : `${basePath}?page=${page}`;
}

export type PaginationItem = number | 'gap';

/** Page numbers to show: first, last, and a window around the current page, with gaps. */
export function paginationItems(current: number, pages: number, windowSize = 2): PaginationItem[] {
  if (pages <= 1) return [1];
  const wanted = new Set<number>([1, pages]);
  for (let p = current - windowSize; p <= current + windowSize; p++) {
    if (p >= 1 && p <= pages) wanted.add(p);
  }
  const sorted = [...wanted].sort((a, b) => a - b);
  const items: PaginationItem[] = [];
  sorted.forEach((p, i) => {
    const skipped = i > 0 ? p - sorted[i - 1] - 1 : 0;
    // "…" hiding exactly one page is pointless: show that page instead.
    if (skipped === 1) items.push(p - 1);
    else if (skipped > 1) items.push('gap');
    items.push(p);
  });
  return items;
}

/** Page 2+ get their own title so they are not duplicates of page 1. */
export function titleWithPage(title: string, page: number, lang: 'ar' | 'en'): string {
  if (page <= 1) return title;
  return lang === 'ar' ? `${title} - صفحة ${page}` : `${title} - Page ${page}`;
}

/** Prefixes the page number so page 2+ of a collection does not repeat page 1's meta description. */
export function descriptionWithPage(description: string, page: number, lang: 'ar' | 'en'): string {
  if (page <= 1 || !description) return description;
  return lang === 'ar' ? `صفحة ${page}: ${description}` : `Page ${page}: ${description}`;
}
