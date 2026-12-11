import Image from 'next/image';
import Link from 'next/link';
import { intlLocaleFor } from '@/lib/locale-codes';

export interface CollectionChipItem {
  id: number | string;
  name: string;
  href: string;
  image?: string | null;
  count?: number;
  groupLabel?: string;
}

interface CollectionChipsProps {
  items: CollectionChipItem[];
  heading: string;
  locale: string;
}

export default function CollectionChips({
  items,
  heading,
  locale,
}: CollectionChipsProps) {
  if (items.length === 0) return null;
  const isAr = locale === 'ar';

  return (
    <section className="mt-6" aria-label={heading}>
      <h2 className="text-sm font-bold text-neutral-700 mb-3">{heading}</h2>
      <div className="flex flex-wrap gap-2.5">
        {items.map((chip) => {
          const initial = chip.name.trim().charAt(0).toUpperCase() || '#';
          return (
            <Link
              key={`${chip.id}-${chip.href}`}
              href={chip.href}
              className="group inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-800 shadow-xs transition-colors hover:border-[#237971] hover:text-[#237971]"
            >
              {chip.image ? (
                <span className="relative h-7 w-7 flex-shrink-0 overflow-hidden rounded-full bg-neutral-100">
                  <Image
                    src={chip.image}
                    alt={chip.name}
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                </span>
              ) : (
                <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-bold text-[#237971]">
                  {initial}
                </span>
              )}
              <span>{chip.name}</span>
              {typeof chip.count === 'number' && chip.count > 0 && (
                <span className="text-xs text-neutral-500">
                  ({chip.count.toLocaleString(intlLocaleFor(isAr))})
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
