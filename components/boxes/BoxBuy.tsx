'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import CardFields from './CardFields';
import { useCardPreview } from './CardPreview';
import { EMPTY_CARD, useCardForm } from './useCardForm';
import { boxesService } from '@/lib/api/services/boxes.service';
import { boxAnalyticsProducts, type Recipient } from '@/lib/boxes';
import { guestBoxes } from '@/lib/guest-boxes';
import { localStorageManager } from '@/lib/localStorageManager';
import { toAnalyticsItem, trackItems } from '@/lib/analytics';
import { getFixedT } from '@/lib/i18n-helpers';
import { getLocalizedPath } from '@/lib/locale-navigation';
import { intlLocaleFor } from '@/lib/locale-codes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToCart, setCart, setLocalCartItems } from '@/store/slices/cartsSlice';
import { clearAuthState } from '@/store/slices/authSlice';
import { ApiException } from '@/lib/api';
import type { BoxMeta, GiftBox } from '@/types/api/box.types';

interface Props {
  box: GiftBox;
  meta: BoxMeta;
  lang: 'ar' | 'en';
  whatsapp: string | null | undefined;
  /** From a gift page: whose ready messages to open on, and the page to credit with the order. */
  recipient?: Recipient | null;
  giftPageSlug?: string | null;
}

export default function BoxBuy({ box, meta, lang, whatsapp, recipient, giftPageSlug }: Props) {
  const t = getFixedT(lang, 'boxes');
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  // The first ready message of that person, so the card opens filled in; the shopper can still change it.
  const [initialCard] = useState(() =>
    recipient ? { ...EMPTY_CARD, cardMessage: (t(`messages.${recipient}`, { returnObjects: true }) as unknown as string[])[0] } : EMPTY_CARD,
  );
  const form = useCardForm(lang, meta, initialCard);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<'added' | 'loose' | 'failed' | null>(null);

  const { setMessage } = useCardPreview();
  useEffect(() => {
    setMessage(form.card.cardMessage);
  }, [form.card.cardMessage, setMessage]);

  const items = () => boxAnalyticsProducts(box).map((i) => toAnalyticsItem(i.product, i.quantity));

  useEffect(() => {
    trackItems('view_item', boxAnalyticsProducts(box).map((i) => toAnalyticsItem(i.product, i.quantity)));
  }, [box]);

  const addBox = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !box.available || !form.validate()) return;
    setBusy(true);
    setResult(null);
    const card = {
      ...form.payload(),
      shipsToRecipient: form.card.shipsToRecipient && !!meta.prepayDetails,
      ...(giftPageSlug ? { giftPageSlug } : {}),
    };
    try {
      if (isAuthenticated) dispatch(setCart(await boxesService.addToCart(box.id, card)));
      else guestBoxes.add({ ...card, boxId: box.id, slug: box.slug });
      trackItems('add_to_cart', items());
      setResult('added');
    } catch (error) {
      if (error instanceof ApiException && error.statusCode === 401) {
        // An expired session: keep the box as a guest.
        guestBoxes.add({ ...card, boxId: box.id, slug: box.slug });
        dispatch(clearAuthState());
        trackItems('add_to_cart', items());
        setResult('added');
      } else if (!form.showServerErrors(error)) setResult('failed');
    } finally {
      setBusy(false);
    }
  };

  // The products on their own: ordinary cart lines, no box and no wrapping.
  const addLoose = async () => {
    setBusy(true);
    setResult(null);
    try {
      if (isAuthenticated) {
        for (const { product, quantity } of box.items) {
          await dispatch(addToCart({ productId: product.id, quantity })).unwrap();
        }
      } else {
        const cart = localStorageManager.getCartItems();
        for (const { product, quantity } of box.items) {
          const line = cart.find((l) => l.productId === product.id);
          if (line) line.quantity += quantity;
          else cart.push({ productId: product.id, quantity });
        }
        localStorageManager.setCartItems(cart);
        dispatch(setLocalCartItems(cart));
      }
      trackItems('add_to_cart', items());
      setResult('loose');
    } catch {
      setResult('failed');
    } finally {
      setBusy(false);
    }
  };

  const price = new Intl.NumberFormat(intlLocaleFor(lang === 'ar'), { style: 'currency', currency: 'EGP', maximumFractionDigits: 0 }).format(box.price);
  const label = !box.available ? t('box.unavailable') : busy ? t('box.adding') : t('box.add');
  const button = 'h-12 rounded-xl bg-brand px-6 font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-neutral-400';
  const status = result && (
    <div role={result === 'failed' ? 'alert' : 'status'} className={`rounded-xl p-3 ${result === 'failed' ? 'border border-brand-terracotta text-brand-terracotta' : 'bg-brand-mint text-brand-ink'}`}>
      {result === 'failed' ? t('box.addFailed') : result === 'loose' ? t('box.forYourselfDone') : t('box.added')}
      {result !== 'failed' && (
        <Link href={getLocalizedPath('/cart', lang)} className="ms-2 inline-flex min-h-11 items-center font-bold text-brand-dark underline">
          {t('box.goToCart')}
        </Link>
      )}
    </div>
  );

  return (
    <form onSubmit={addBox} noValidate className="space-y-4">
      <CardFields lang={lang} meta={meta} whatsapp={whatsapp} form={form} />
      {status}
      <button type="submit" disabled={busy || !box.available} className={`${button} hidden w-full md:block`}>
        {label}
      </button>
      <button type="button" onClick={addLoose} disabled={busy || !box.available} className="inline-flex min-h-11 items-center text-sm font-semibold text-neutral-700 underline underline-offset-4 disabled:opacity-50">
        {t('box.forYourself')}
      </button>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200 bg-white/95 backdrop-blur md:hidden">
        <div className="flex items-center gap-3 px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <span className="shrink-0 font-black">{price}</span>
          <button type="submit" disabled={busy || !box.available} className={`${button} flex-1`}>
            {label}
          </button>
        </div>
      </div>
    </form>
  );
}
