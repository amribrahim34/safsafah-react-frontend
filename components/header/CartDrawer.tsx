'use client';

import { useState } from 'react';
import Link from 'next/link';
import { X, ShoppingBag, Trash2 } from 'lucide-react';
import { useCartBoxes } from '@/hooks/useCartBoxes';
import { boxTotals } from '@/lib/boxes';
import { formatEgp } from '@/lib/format-price';
import { getLocalizedPath } from '@/lib/localized-path';
import { getFixedT } from '@/lib/i18n-helpers';
import type { Locale } from '@/lib/locale-navigation';
import CartDrawerFooter from './cart-drawer/CartDrawerFooter';
import CartDrawerItem from './cart-drawer/CartDrawerItem';
import { useCartDrawerLines } from './cart-drawer/useCartDrawerLines';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isRTL: boolean;
  brandPrimary: string;
  lang: Locale;
  mounted: boolean;
}

/** Slide-in mini cart, opened from the header. */
export default function CartDrawer({ isOpen, onClose, brandPrimary, lang, mounted }: CartDrawerProps) {
  const t = getFixedT(lang, 'home');
  const { lines, subtotal, discount, isAuthenticated, isBusy, isLoading } = useCartDrawerLines(lang);
  const { lines: boxLines, remove: removeBox } = useCartBoxes();
  const [failedBox, setFailedBox] = useState<string | null>(null);
  const boxes = boxTotals(boxLines.map((l) => l.box));
  const boxText = getFixedT(lang, 'boxes');
  const isEmpty = lines.length === 0 && boxLines.length === 0;

  const deleteBox = async (key: string) => {
    setFailedBox(null);
    try {
      await removeBox(key);
    } catch {
      setFailedBox(key);
    }
  };

  if (!mounted) return null;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[102] transition-opacity duration-300"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Always slides in from the right. */}
      <div
        inert={!isOpen}
        role="dialog"
        aria-modal={isOpen || undefined}
        aria-label={t('header.cart')}
        className={`fixed top-0 right-0 h-full w-80 md:w-96 bg-white shadow-2xl z-[103] flex flex-col transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4 border-b border-neutral-200 shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" style={{ color: brandPrimary }} aria-hidden="true" />
            <h2 className="font-bold text-lg text-neutral-800">{t('header.cart')}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-neutral-100 rounded-xl transition-colors"
            aria-label={t('header.closeCart')}
          >
            <X className="w-5 h-5 text-neutral-600" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-full p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900" />
            </div>
          ) : !isEmpty ? (
            <div className="p-4 space-y-3">
              {boxLines.map((line) => (
                <div key={line.key} className="rounded-2xl border border-brand/30 p-3 text-brand-ink">
                  <div className="flex items-start gap-2">
                    <Link href={getLocalizedPath('/cart', lang)} onClick={onClose} className="flex flex-1 justify-between gap-3">
                      <span>
                        <span className="block font-bold">{line.box ? (lang === 'ar' ? line.box.nameAr : line.box.nameEn) : boxText('box.section')}</span>
                        <span className="ph-no-capture block text-sm text-neutral-600">{boxText('cart.toLine', { name: line.card.cardTo })}</span>
                      </span>
                      {line.box?.available && <span className="shrink-0 font-bold">{formatEgp(line.box.price, lang)}</span>}
                    </Link>
                    <button
                      type="button"
                      onClick={() => deleteBox(line.key)}
                      aria-label={boxText('cart.remove')}
                      className="-my-2 -me-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  {failedBox === line.key && <p role="alert" className="mt-2 text-sm text-brand-terracotta">{boxText('cart.removeFailed')}</p>}
                </div>
              ))}
              {lines.map((line) => (
                <CartDrawerItem
                  key={line.key}
                  line={line}
                  lang={lang}
                  brandPrimary={brandPrimary}
                  busy={isBusy}
                  t={t}
                  onNavigate={onClose}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <ShoppingBag className="w-16 h-16 text-neutral-300 mb-3" />
              <p className="text-neutral-600 font-medium">{t('header.cartEmpty')}</p>
            </div>
          )}
        </div>

        {!isEmpty && (
          <CartDrawerFooter
            // Each box row shows its full price, wrapping included, so the subtotal does too.
            subtotal={subtotal + boxes.products + boxes.packaging}
            discount={discount + boxes.saving}
            lang={lang}
            brandPrimary={brandPrimary}
            isAuthenticated={isAuthenticated}
            t={t}
            onNavigate={onClose}
          />
        )}
      </div>
    </>
  );
}
