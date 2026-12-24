'use client';

import { EGYPT_FREE_SHIPPING_THRESHOLD } from "@/lib/offer-shipping";
import { useEffect, useState } from "react";
import type { BrandColors } from "@/types/models/brand";
import { getFixedT } from '@/lib/i18n-helpers';

interface MiniCartProps {
  /** Set to control the panel from outside; otherwise it opens on the `open-mini-cart` event. */
  open?: boolean;
  onClose?: () => void;
  brand: BrandColors;
  lang: string;
}

export default function MiniCart({ open: controlledOpen, onClose, brand, lang }: MiniCartProps) {
  const t = getFixedT(lang, 'productUi');
  const [openedByEvent, setOpenedByEvent] = useState(false);
  const isOpen = controlledOpen ?? openedByEvent;

  useEffect(() => {
    const handler = () => setOpenedByEvent(true);
    document.addEventListener('open-mini-cart', handler);
    return () => document.removeEventListener('open-mini-cart', handler);
  }, []);

  const handleClose = () => {
    setOpenedByEvent(false);
    onClose?.();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/30" onClick={handleClose} />
      <div className="absolute right-0 top-0 h-full w-[92%] md:w-[420px] bg-white shadow-xl p-4">
        <div className="flex items-center justify-between">
          <div className="font-bold">{t('miniCart.yourBag')}</div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t('miniCart.closeCart')}
            className="text-neutral-600"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
        <div className="mt-3 text-sm text-neutral-700">
          {t('miniCart.itemAddedFreeShipping', { amount: EGYPT_FREE_SHIPPING_THRESHOLD })}
        </div>
        <div className="mt-4">
          <button
            type="button"
            className="w-full px-5 py-3 rounded-2xl text-white font-semibold"
            style={{ background: brand.primary }}
          >
            {t('miniCart.checkout')}
          </button>
          <div className="text-xs text-neutral-500 mt-2">
            {t('miniCart.oneStepCloserToGlowing')}
          </div>
        </div>
      </div>
    </div>
  );
}
