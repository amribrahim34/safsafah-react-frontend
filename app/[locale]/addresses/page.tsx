'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';

import LoginRequired from '@/components/auth/LoginRequired';
import { BRAND } from '@/content/brand';
import { useRequireLogin } from '@/hooks/useRequireLogin';
import { getFixedT } from '@/lib/i18n-helpers';
import { getLocalizedPath, useLocale } from '@/lib/locale-navigation';
import { dirFor } from '@/lib/locale-codes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  createAddress,
  editAddress,
  fetchAddresses,
  removeAddress,
} from '@/store/slices/addressesSlice';
import type { AddressResponse } from '@/types';

interface Draft {
  name: string;
  details: string;
  notes: string;
}

const EMPTY_DRAFT: Draft = { name: '', details: '', notes: '' };

function AddressesContent() {
  const lang = useLocale();
  const isRTL = lang === 'ar';
  const t = getFixedT(lang, 'account');
  const dispatch = useAppDispatch();
  const { addresses, isLoading, error } = useAppSelector((state) => state.addresses);

  // null = form closed, 'new' = adding, a number = editing that address.
  const [editing, setEditing] = useState<'new' | number | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);

  useEffect(() => {
    dispatch(fetchAddresses());
  }, [dispatch]);

  const openNew = () => {
    setDraft(EMPTY_DRAFT);
    setFieldError(null);
    setActionError(null);
    setEditing('new');
  };

  const openEdit = (address: AddressResponse) => {
    setDraft({ name: address.name ?? '', details: address.details ?? '', notes: address.notes ?? '' });
    setFieldError(null);
    setActionError(null);
    setEditing(address.id);
  };

  const closeForm = () => {
    setEditing(null);
    setFieldError(null);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft.details.trim()) {
      setFieldError(t('addresses.page.detailsRequired'));
      return;
    }
    setSaving(true);
    setFieldError(null);
    setActionError(null);
    const body = {
      name: draft.name.trim() || null,
      details: draft.details.trim(),
      notes: draft.notes.trim() || null,
    };
    const action =
      editing === 'new'
        ? await dispatch(createAddress(body))
        : await dispatch(editAddress({ id: editing as number, changes: body }));
    setSaving(false);
    if (action.meta.requestStatus === 'fulfilled') closeForm();
    else setActionError(t('addresses.page.saveError'));
  };

  const onDelete = async (id: number) => {
    setActionError(null);
    const action = await dispatch(removeAddress(id));
    setConfirmingId(null);
    if (action.meta.requestStatus !== 'fulfilled') setActionError(t('addresses.page.deleteError'));
  };

  const Back = isRTL ? ArrowRight : ArrowLeft;
  const inputClass =
    'w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-500';

  return (
    <div className="min-h-screen bg-white text-neutral-900" dir={dirFor(isRTL)}>
      <main className="max-w-2xl mx-auto px-4 py-6">
        <Link
          href={getLocalizedPath('/account', lang)}
          className="inline-flex items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900"
        >
          <Back className="w-4 h-4" aria-hidden="true" />
          {t('addresses.page.back')}
        </Link>

        <div className="mt-3 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold">{t('addresses.page.title')}</h1>
          {editing === null && (
            <button
              type="button"
              onClick={openNew}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-white"
              style={{ backgroundColor: BRAND.primary }}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              {t('addresses.page.add')}
            </button>
          )}
        </div>

        {actionError && (
          <div role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
            {actionError}
          </div>
        )}

        {editing !== null && (
          <form onSubmit={onSubmit} className="mt-4 space-y-3 rounded-3xl border border-neutral-200 p-4" noValidate>
            <label className="block text-sm font-semibold">
              {t('addresses.page.nameLabel')}
              <input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder={t('addresses.page.namePlaceholder')}
                maxLength={255}
                className={`${inputClass} mt-1 font-normal`}
              />
            </label>
            <label className="block text-sm font-semibold">
              {t('addresses.page.detailsLabel')}
              <textarea
                value={draft.details}
                onChange={(e) => setDraft({ ...draft, details: e.target.value })}
                placeholder={t('addresses.page.detailsPlaceholder')}
                maxLength={1000}
                rows={3}
                aria-invalid={fieldError ? true : undefined}
                className={`${inputClass} mt-1 font-normal`}
              />
              {fieldError && <span className="mt-1 block text-xs font-normal text-red-600">{fieldError}</span>}
            </label>
            <label className="block text-sm font-semibold">
              {t('addresses.page.notesLabel')}
              <input
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                maxLength={1000}
                className={`${inputClass} mt-1 font-normal`}
              />
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                style={{ backgroundColor: BRAND.primary }}
              >
                {saving ? t('addresses.page.saving') : t('addresses.page.save')}
              </button>
              <button type="button" onClick={closeForm} className="rounded-xl border px-4 py-2 text-sm">
                {t('addresses.page.cancel')}
              </button>
            </div>
          </form>
        )}

        <div className="mt-4 space-y-3">
          {isLoading && addresses.length === 0 && (
            <div className="py-6 text-sm text-neutral-500">{t('addresses.loading')}</div>
          )}
          {error && addresses.length === 0 && <div className="py-6 text-sm text-red-600">{t('addresses.error')}</div>}
          {!isLoading && !error && addresses.length === 0 && editing === null && (
            <div className="py-6 text-sm text-neutral-500">{t('addresses.empty')}</div>
          )}

          {addresses.map((address) => (
            <div key={address.id} className="rounded-3xl border border-neutral-200 bg-neutral-50 p-4">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0" style={{ color: BRAND.primary }} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold">{address.name || t('addresses.fallback')}</div>
                  <div className="mt-0.5 text-sm text-neutral-700 break-words">{address.details}</div>
                  {address.notes && <div className="mt-1 text-xs text-neutral-500 break-words">{address.notes}</div>}
                </div>
              </div>

              {confirmingId === address.id ? (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold">{t('addresses.page.confirmDelete')}</span>
                  <button
                    type="button"
                    onClick={() => onDelete(address.id)}
                    className="rounded-xl bg-red-600 px-3 py-1.5 font-semibold text-white"
                  >
                    {t('addresses.page.yes')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingId(null)}
                    className="rounded-xl border px-3 py-1.5"
                  >
                    {t('addresses.page.no')}
                  </button>
                </div>
              ) : (
                <div className="mt-3 flex gap-2 text-sm">
                  <button
                    type="button"
                    onClick={() => openEdit(address)}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                    {t('addresses.page.edit')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingId(address.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    {t('addresses.page.delete')}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

/** Guests stay on the page and get a sign-in prompt, like the rest of the account area. */
export default function AddressesPage() {
  const { needsLogin } = useRequireLogin();
  const lang = useLocale();
  if (needsLogin) {
    return <LoginRequired message={getFixedT(lang, 'account')('addresses.page.loginMessage')} />;
  }
  return <AddressesContent />;
}
