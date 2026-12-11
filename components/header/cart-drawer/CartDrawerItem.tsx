import Image from 'next/image';
import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { env } from '@/config';
import { formatEgp } from '@/lib/format-price';
import type { TFunction } from 'i18next';

/** One row of the drawer, the same for signed-in and guest carts. */
export interface CartDrawerLine {
  key: string | number;
  name: string;
  image?: string | null;
  href: string;
  lineTotal: number;
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
}

interface CartDrawerItemProps {
  line: CartDrawerLine;
  lang: 'ar' | 'en';
  brandPrimary: string;
  /** Disables the quantity buttons while a server update is in flight. */
  busy?: boolean;
  t: TFunction;
  onNavigate: () => void;
}

function absoluteImageUrl(imageUrl: string): string {
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) return imageUrl;
  const baseUrl = env.NEXT_PUBLIC_API_BASE_URL || '';
  return `${baseUrl}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
}

export default function CartDrawerItem({
  line,
  lang,
  brandPrimary,
  busy = false,
  t,
  onNavigate,
}: CartDrawerItemProps) {
  const isLast = line.quantity <= 1;

  return (
    <div className="flex gap-3 p-2 rounded-xl hover:bg-neutral-50 transition-colors">
      {line.image && (
        <Link href={line.href} onClick={onNavigate} className="flex-shrink-0">
          <Image
            src={absoluteImageUrl(line.image)}
            alt={line.name}
            width={56}
            height={56}
            className="w-14 h-14 object-cover rounded-lg"
          />
        </Link>
      )}

      <div className="flex-1 min-w-0 flex items-start">
        <Link href={line.href} onClick={onNavigate} className="hover:underline block min-w-0">
          <h4 className="font-semibold text-sm truncate leading-snug">{line.name}</h4>
        </Link>
      </div>

      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
        <span className="font-bold text-sm whitespace-nowrap" style={{ color: brandPrimary }}>
          {formatEgp(line.lineTotal, lang)}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={busy}
            onClick={line.onDecrease}
            aria-label={isLast ? t('header.remove') : t('header.decrease')}
            className="w-7 h-7 rounded-md flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: '#fee2e2', color: '#dc2626' }}
          >
            {isLast ? (
              <Trash2 size={12} strokeWidth={2.5} />
            ) : (
              <span className="text-sm font-bold leading-none select-none">−</span>
            )}
          </button>

          <span className="w-7 text-center text-sm font-bold tabular-nums select-none">
            {line.quantity}
          </span>

          <button
            type="button"
            disabled={busy}
            onClick={line.onIncrease}
            aria-label={t('header.increase')}
            className="w-7 h-7 rounded-md flex items-center justify-center text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: brandPrimary }}
          >
            <span className="text-sm font-bold leading-none select-none">+</span>
          </button>
        </div>
      </div>
    </div>
  );
}
