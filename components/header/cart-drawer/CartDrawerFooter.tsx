import Link from 'next/link';
import type { TFunction } from 'i18next';
import { formatEgp } from '@/lib/format-price';
import { getLocalizedPath } from '@/lib/locale-navigation';

interface CartDrawerFooterProps {
  subtotal: number;
  discount: number;
  lang: 'ar' | 'en';
  brandPrimary: string;
  /** Signed-in shoppers go straight to checkout; guests review the cart first. */
  isAuthenticated: boolean;
  t: TFunction;
  onNavigate: () => void;
}

/** Totals and the checkout / view-cart button. */
export default function CartDrawerFooter({
  subtotal,
  discount,
  lang,
  brandPrimary,
  isAuthenticated,
  t,
  onNavigate,
}: CartDrawerFooterProps) {
  const total = Math.max(0, subtotal - discount);

  return (
    <div className="border-t border-neutral-200 p-4 bg-neutral-50 shrink-0">
      <div className="space-y-2 mb-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-neutral-500">{t('header.subtotal')}</span>
          <span className="font-medium text-neutral-800">{formatEgp(subtotal, lang)}</span>
        </div>

        {discount > 0 && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-neutral-500">{t('header.discount')}</span>
            <span className="font-medium text-green-600">−{formatEgp(discount, lang)}</span>
          </div>
        )}

        <div className="border-t border-neutral-200 pt-2 flex items-center justify-between">
          <span className="font-semibold text-neutral-700">{t('header.total')}</span>
          <span className="font-bold text-lg" style={{ color: brandPrimary }}>
            {formatEgp(total, lang)}
          </span>
        </div>
      </div>

      <Link
        href={getLocalizedPath('/cart', lang)}
        onClick={onNavigate}
        className="block w-full text-center py-2.5 rounded-xl text-white font-semibold hover:opacity-90 transition-opacity"
        style={{ background: brandPrimary }}
      >
        {isAuthenticated ? t('header.checkout') : t('header.viewCart')}
      </Link>
    </div>
  );
}
