import Link from 'next/link';

interface BlogEmptyStateProps {
  locale: string;
  /** Offer a way back to the unfiltered list. */
  hasFilters: boolean;
  labels: { noResults: string; noResultsHint: string; clearAll: string };
}

/** Shown when no posts match the current search or category. */
export default function BlogEmptyState({ locale, hasFilters, labels }: BlogEmptyStateProps) {
  return (
    <div className="text-center py-20 bg-white rounded-2xl border border-neutral-100 px-4">
      <p className="text-2xl mb-2" aria-hidden="true">✦</p>
      <p className="text-neutral-700 font-medium">{labels.noResults}</p>
      <p className="text-sm text-neutral-500 mt-1">{labels.noResultsHint}</p>
      {hasFilters && (
        <Link
          href={`/${locale}/blog`}
          className="inline-block mt-5 px-5 py-2.5 rounded-full text-sm font-medium bg-brand text-white hover:opacity-90 transition-opacity"
        >
          {labels.clearAll}
        </Link>
      )}
    </div>
  );
}
