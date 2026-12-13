'use client';

import { useState } from 'react';
import { Tag } from 'lucide-react';
import { getFixedT } from '@/lib/i18n-helpers';
import { useLocale } from '@/lib/locale-navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { removePromoCode } from '@/store/slices/cartsSlice';

/** The promo code on the signed-in shopper's cart, with a way to take it off. */
export default function AppliedPromo({ onRemoved }: { onRemoved?: () => void }) {
  const lang = useLocale();
  const t = getFixedT(lang, 'cart');
  const dispatch = useAppDispatch();
  const code = useAppSelector((state) => (state.auth.isAuthenticated ? state.cart.cart?.promoCode : null));
  const [removing, setRemoving] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!code) return null;

  const remove = async () => {
    setRemoving(true);
    setFailed(false);
    try {
      await dispatch(removePromoCode()).unwrap();
      onRemoved?.();
    } catch {
      setFailed(true);
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="rounded-2xl bg-emerald-50 px-4 py-2 text-sm text-emerald-900">
      <div className="flex items-center gap-2">
        <Tag className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 font-semibold">{t('promo_in_use', { code })}</span>
        <button
          type="button"
          onClick={remove}
          disabled={removing}
          className="ms-auto min-h-11 shrink-0 px-2 font-bold text-red-700 underline disabled:opacity-50"
        >
          {removing ? t('promo_removing') : t('promo_remove')}
        </button>
      </div>
      {failed && (
        <div role="alert" className="pb-1 text-red-700">
          {t('promo_remove_failed')}
        </div>
      )}
    </div>
  );
}
