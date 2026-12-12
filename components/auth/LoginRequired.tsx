'use client';

import { UserRound } from 'lucide-react';
import { BRAND } from '@/content/brand';
import { useLocale } from '@/lib/locale-navigation';
import { useAuthModal } from '@/hooks/useAuthModal';

interface LoginRequiredProps {
  /** Short line on what signing in unlocks here, e.g. "Sign in to see your orders." */
  message?: string;
  className?: string;
}

/**
 * Shown in place of a page (or a part of it) that needs an account. Guests are not sent
 * away anymore: they stay on the page and this button opens the sign-in window.
 */
export default function LoginRequired({ message, className }: LoginRequiredProps) {
  const locale = useLocale();
  const isRTL = locale === 'ar';
  const openAuth = useAuthModal();

  return (
    <div className={className ?? 'min-h-[50vh] flex items-center justify-center px-4 py-10'} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-6 text-center">
        <UserRound aria-hidden="true" className="mx-auto h-10 w-10" style={{ color: BRAND.primary }} />
        <h2 className="mt-3 text-lg font-extrabold text-neutral-900">
          {isRTL ? 'سجّل دخولك عشان تكمل' : 'Sign in to continue'}
        </h2>
        <p className="mt-1 text-sm text-neutral-600">
          {message ?? (isRTL ? 'الصفحة دي محتاجة حساب.' : 'This page needs an account.')}
        </p>
        <div className="mt-5 grid gap-2">
          <button
            type="button"
            onClick={() => openAuth({ view: 'login' })}
            className="w-full rounded-2xl px-5 py-3 font-semibold text-white hover:opacity-90"
            style={{ background: BRAND.primary }}
          >
            {isRTL ? 'تسجيل الدخول' : 'Sign in'}
          </button>
          <button
            type="button"
            onClick={() => openAuth({ view: 'signup' })}
            className="w-full rounded-2xl border px-5 py-3 font-semibold"
            style={{ borderColor: BRAND.primary, color: BRAND.primary }}
          >
            {isRTL ? 'إنشاء حساب' : 'Create account'}
          </button>
        </div>
      </div>
    </div>
  );
}
