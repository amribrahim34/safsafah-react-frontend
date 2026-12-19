'use client';

import Link from 'next/link';
import { Check, ShoppingBag } from 'lucide-react';
import { useAddProductsToCart } from '@/hooks/useAddProductsToCart';
import { getFixedT } from '@/lib/i18n-helpers';
import { formatEgp } from '@/lib/format-price';
import { purchasableProducts } from '@/lib/routines';
import { showProductToast } from '@/lib/swal';
import type { RoutineStep } from '@/types/api/routine.types';

interface AddRoutineToCartButtonProps {
  steps: RoutineStep[];
  locale: 'ar' | 'en';
  className?: string;
}

/**
 * "Add the whole routine": one of each distinct product that is in stock (a product used morning
 * and evening is added once). Out-of-stock products are left out, and the shopper is told.
 */
export default function AddRoutineToCartButton({ steps, locale, className = '' }: AddRoutineToCartButtonProps) {
  const t = getFixedT(locale, 'routines');
  const isAr = locale === 'ar';
  const { buy, skipped } = purchasableProducts(steps);
  const { isAdding, allInCart, addAll } = useAddProductsToCart(buy);

  const price = buy.reduce((sum, product) => sum + Number(product.finalPrice ?? product.price ?? 0), 0);

  const handleAdd = async () => {
    if (await addAll()) showProductToast(t('cart.added'), isAr);
  };

  if (buy.length === 0) {
    return <p className={`text-sm font-semibold text-red-700 ${className}`}>{t('cart.noneAvailable')}</p>;
  }

  return (
    <div className={className}>
      {allInCart ? (
        <Link
          href={`/${locale}/cart`}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#8DA78A] px-6 py-3 text-sm font-bold text-white shadow-sm transition-opacity hover:opacity-90 sm:w-auto sm:text-base"
        >
          <Check className="h-5 w-5" aria-hidden="true" />
          {t('cart.inCart')}
        </Link>
      ) : (
        <button
          type="button"
          onClick={handleAdd}
          disabled={isAdding}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#007F75] px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#288880] disabled:opacity-60 sm:w-auto sm:text-base"
        >
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          {isAdding ? t('cart.adding') : t('cart.add', { price: formatEgp(price, locale) })}
        </button>
      )}

      {skipped.length > 0 && (
        <p role="status" className="mt-2 text-xs font-medium text-amber-800">
          {t('cart.someUnavailable', { missing: skipped.length })}
        </p>
      )}
    </div>
  );
}
