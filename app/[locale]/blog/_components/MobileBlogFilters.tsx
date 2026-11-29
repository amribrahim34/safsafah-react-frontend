import Link from 'next/link';
import type { BlogCategory } from '@/types/models/blog';
import { BRAND } from '@/content/brand';
import { resolveBlogCategoryName } from '@/lib/blog-utils';

interface MobileBlogFiltersProps {
  locale: string;
  categories: BlogCategory[];
  selectedCategorySlug: string;
  selectedCategoryId?: number;
  searchQuery: string;
  buildHref: (opts: { page?: number; categorySlug?: string; search?: string }) => string;
  labels: {
    searchPlaceholder: string;
    searchSubmit: string;
    allCategories: string;
  };
}

export default function MobileBlogFilters({
  locale,
  categories,
  selectedCategorySlug,
  selectedCategoryId,
  searchQuery,
  buildHref,
  labels,
}: MobileBlogFiltersProps) {
  const isRTL = locale === 'ar';
  const hasCategoryFilter = Boolean(selectedCategorySlug || selectedCategoryId);

  return (
    <div className="md:hidden px-4 mb-6 space-y-4" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Search form */}
      <form method="GET" action={`/${locale}/blog`} className="relative">
        {selectedCategorySlug && (
          <input type="hidden" name="category" value={selectedCategorySlug} />
        )}
        <input
          type="search"
          name="search"
          defaultValue={searchQuery}
          placeholder={labels.searchPlaceholder}
          aria-label={labels.searchPlaceholder}
          className="w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3 pe-10 text-sm text-neutral-800 placeholder-neutral-400 outline-none focus:border-brand focus:ring-1 focus:ring-brand transition-all"
        />
        <button
          type="submit"
          aria-label={labels.searchSubmit}
          className="absolute top-1/2 -translate-y-1/2 end-3 text-neutral-400 hover:text-brand transition-colors"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </button>
      </form>

      {/* Horizontal category scroll pills */}
      {categories.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          <Link
            href={buildHref({ search: searchQuery || undefined })}
            className="flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all"
            style={
              !hasCategoryFilter
                ? { backgroundColor: BRAND.primary, color: '#fff', borderColor: BRAND.primary }
                : { backgroundColor: '#fff', color: '#374151', borderColor: '#e5e7eb' }
            }
          >
            {labels.allCategories}
          </Link>
          {categories.map((cat) => {
            const name = resolveBlogCategoryName(cat, locale);
            const isActive =
              (selectedCategorySlug && cat.slug === selectedCategorySlug) ||
              (selectedCategoryId != null && cat.id === selectedCategoryId);
            return (
              <Link
                key={cat.id}
                href={buildHref({
                  categorySlug: cat.slug,
                  search: searchQuery || undefined,
                })}
                className="flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border transition-all"
                style={
                  isActive
                    ? { backgroundColor: BRAND.primary, color: '#fff', borderColor: BRAND.primary }
                    : { backgroundColor: '#fff', color: '#374151', borderColor: '#e5e7eb' }
                }
              >
                {name}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
