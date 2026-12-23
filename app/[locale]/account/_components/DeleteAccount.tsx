'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { del } from '@/lib/api/client';
import { createThemedSwal } from '@/lib/swal';
import { getLocalizedPath } from '@/lib/localized-path';
import { useAppDispatch } from '@/store/hooks';
import { logout } from '@/store/slices/authSlice';

const COPY = {
  ar: {
    title: 'حذف الحساب',
    hint: 'هنمسح بياناتك الشخصية من حسابك. طلباتك السابقة بتفضل محفوظة عندنا.',
    button: 'احذف حسابي',
    policy: 'إيه اللي بيتمسح وإيه اللي بيفضل؟',
    confirmTitle: 'متأكدين من حذف الحساب؟',
    confirmText:
      'هيتمسح الإيميل والموبايل والعناوين المحفوظة والسلة والمفضلة وملف البشرة والنقاط. الطلبات واسمك وعنوان ورقم كل طلب بيفضلوا. مفيش رجوع.',
    confirmCheck: 'فاهم إن الحذف نهائي',
    mustCheck: 'علّم على الموافقة الأول',
    confirm: 'احذف الحساب',
    cancel: 'إلغاء',
    done: 'اتحذف حسابك',
    failed: 'مقدرناش نحذف الحساب، حاول تاني أو تواصل معنا.',
  },
  en: {
    title: 'Delete account',
    hint: 'We remove your personal data from your account. Your past orders stay on record.',
    button: 'Delete my account',
    policy: 'What is deleted and what is kept?',
    confirmTitle: 'Delete your account?',
    confirmText:
      'Your email, mobile, saved addresses, cart, favourites, beauty profile and points will be deleted. Your orders, your name and the address and phone on each order are kept. This cannot be undone.',
    confirmCheck: 'I understand this is permanent',
    mustCheck: 'Please tick the box first',
    confirm: 'Delete account',
    cancel: 'Cancel',
    done: 'Your account has been deleted',
    failed: 'We could not delete the account. Try again or contact us.',
  },
};

export default function DeleteAccount({ lang }: { lang: 'ar' | 'en' }) {
  const t = COPY[lang];
  const dispatch = useAppDispatch();
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    const swal = await createThemedSwal(lang === 'ar');
    const { isConfirmed } = await swal.fire({
      icon: 'warning',
      title: t.confirmTitle,
      text: t.confirmText,
      input: 'checkbox',
      inputPlaceholder: t.confirmCheck,
      inputValidator: (checked) => (checked ? null : t.mustCheck),
      showCancelButton: true,
      confirmButtonText: t.confirm,
      confirmButtonColor: '#dc2626',
      cancelButtonText: t.cancel,
    });
    if (!isConfirmed) return;

    setBusy(true);
    try {
      await del('/profile');
    } catch (error) {
      setBusy(false);
      // The server explains refusals (guest sign-in, collaborator accounts) in the reader's language.
      await swal.fire({ icon: 'error', title: error instanceof Error ? error.message : t.failed });
      return;
    }

    await swal.fire({ icon: 'success', title: t.done });
    // The token is already revoked, so clear the signed-in state without calling the logout API.
    dispatch(logout.fulfilled(undefined, 'account-deleted'));
    window.location.assign(getLocalizedPath('/', lang));
  };

  return (
    <section className="rounded-3xl border border-neutral-200 p-4 bg-white">
      <div className="text-lg font-extrabold mb-1">{t.title}</div>
      <p className="text-sm text-neutral-600">{t.hint}</p>
      <a href={getLocalizedPath('/privacy-policy#delete-account', lang)} className="text-sm underline text-neutral-600">
        {t.policy}
      </a>
      <button
        type="button"
        onClick={handleDelete}
        disabled={busy}
        className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-2xl border border-red-200 text-red-600 font-semibold text-sm py-2.5 hover:bg-red-50 disabled:opacity-50"
      >
        <Trash2 className="w-4 h-4" />
        {t.button}
      </button>
    </section>
  );
}
