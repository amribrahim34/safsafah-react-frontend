'use client';

import { useState } from 'react';
import Link from 'next/link';
import BoxContents from './BoxContents';
import CardFields from './CardFields';
import { useCardForm } from './useCardForm';
import { syncGuestBoxes } from '@/lib/guest-boxes-sync';
import { guestBoxes } from '@/lib/guest-boxes';
import { getFixedT } from '@/lib/i18n-helpers';
import { getLocalizedPath } from '@/lib/locale-navigation';
import { useAppDispatch } from '@/store/hooks';
import { setCart } from '@/store/slices/cartsSlice';
import type { useCartBoxes, BoxLine } from '@/hooks/useCartBoxes';
import type { BoxCard, BoxMeta } from '@/types/api/box.types';

type CartBoxesState = ReturnType<typeof useCartBoxes>;

const quiet = 'inline-flex min-h-11 items-center font-semibold underline underline-offset-4';

function Editor({ lang, meta, line, onSave, onClose }: { lang: 'ar' | 'en'; meta: BoxMeta; line: BoxLine; onSave: (card: BoxCard) => Promise<void>; onClose: () => void }) {
  const t = getFixedT(lang, 'boxes');
  const form = useCardForm(lang, meta, line.card);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  // Not a <form>: the cart and checkout have their own.
  const save = async () => {
    if (!form.validate()) return;
    setBusy(true);
    setFailed(false);
    try {
      await onSave(form.payload());
      onClose();
    } catch (error) {
      if (!form.showServerErrors(error)) setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3 space-y-3 border-t border-neutral-200 pt-3">
      <CardFields lang={lang} meta={meta} whatsapp={null} form={form} />
      {failed && <p role="alert" className="text-sm text-brand-terracotta">{t('cart.saveFailed')}</p>}
      <div className="flex gap-3">
        <button type="button" onClick={save} disabled={busy} className="h-12 rounded-xl bg-brand px-6 font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
          {t('cart.save')}
        </button>
        <button type="button" onClick={onClose} className={quiet}>{t('cart.cancel')}</button>
      </div>
    </div>
  );
}

export default function CartBoxes({ lang, state }: { lang: 'ar' | 'en'; state: CartBoxesState }) {
  const t = getFixedT(lang, 'boxes');
  const dispatch = useAppDispatch();
  const [editing, setEditing] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const { lines, unsynced, meta } = state;
  const name = (p: { nameAr: string; nameEn: string }) => (lang === 'ar' ? p.nameAr : p.nameEn);

  const remove = async (key: string) => {
    setFailed(null);
    try {
      await state.remove(key);
    } catch {
      setFailed(key);
    }
  };

  const retry = async () => {
    const { cart, error } = await syncGuestBoxes();
    if (cart) dispatch(setCart(cart));
    setSyncError(error);
  };

  return (
    <>
      {lines.map((line) => (
        <BoxContents
          key={line.key}
          lang={lang}
          name={line.box ? name(line.box) : t('box.section')}
          products={(line.box?.items ?? []).map((i) => ({ key: i.product.id, name: name(i.product), quantity: i.quantity, image: i.product.image }))}
          packaging={line.box?.available ? line.box.packagingPrice : 0}
          card={line.card}
        >
          {!line.box?.available && <p role="alert" className="mt-2 text-sm font-semibold text-brand-terracotta">{t('cart.unavailable')}</p>}
          {failed === line.key && <p role="alert" className="mt-2 text-sm text-brand-terracotta">{t('cart.removeFailed')}</p>}
          {editing === line.key && meta ? (
            <Editor lang={lang} meta={meta} line={line} onSave={(card) => state.update(line.key, card)} onClose={() => setEditing(null)} />
          ) : (
            <div className="mt-1 flex flex-wrap gap-4 text-sm">
              <button type="button" onClick={() => setEditing(line.key)} disabled={!meta} className={`${quiet} text-brand disabled:opacity-50`}>{t('cart.edit')}</button>
              <button type="button" onClick={() => remove(line.key)} className={`${quiet} text-neutral-600`}>{t('cart.remove')}</button>
            </div>
          )}
        </BoxContents>
      ))}

      {unsynced.map((line) => (
        <div key={line.key} role="alert" className="rounded-2xl border border-brand-terracotta p-4 text-sm">
          <p>{t('cart.syncFailed', { reason: syncError ?? (line.box ? name(line.box) : '') })}</p>
          <div className="flex flex-wrap gap-4">
            <button type="button" onClick={retry} className={`${quiet} text-brand`}>{t('cart.retry')}</button>
            {line.box && <Link href={getLocalizedPath(`/boxes/${line.box.slug}`, lang)} className={`${quiet} text-brand`}>{name(line.box)}</Link>}
            <button type="button" onClick={() => guestBoxes.remove(line.key)} className={`${quiet} text-neutral-600`}>{t('cart.remove')}</button>
          </div>
        </div>
      ))}
    </>
  );
}
