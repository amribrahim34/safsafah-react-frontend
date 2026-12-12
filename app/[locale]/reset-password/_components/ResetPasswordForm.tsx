'use client';

import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { BRAND } from '@/content/brand';
import { useLocale } from '@/lib/locale-navigation';
import { useDir } from '@/hooks/useDir';
import { useAuthModal } from '@/hooks/useAuthModal';
import { authService } from '@/lib/api/services/auth.service';
import { ApiException } from '@/lib/api/client';
import PasswordInput from '@/components/forms/PasswordInput';

const MIN_PASSWORD_LENGTH = 6;

/** Page the reset email links to: /{locale}/reset-password?token=...&email=... */
export default function ResetPasswordForm() {
  const locale = useLocale();
  const isRTL = locale === 'ar';
  useDir();
  const openAuth = useAuthModal();
  const params = useSearchParams();
  const token = params.get('token') ?? '';
  const email = params.get('email') ?? '';

  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [linkInvalid, setLinkInvalid] = useState(!token || !email);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(isRTL ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : 'Password must be at least 6 characters');
      return;
    }
    if (password !== confirmation) {
      setError(isRTL ? 'كلمتين المرور مش متطابقتين' : 'The two passwords do not match');
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      await authService.resetPassword({ token, email, password, password_confirmation: confirmation });
      setDone(true);
    } catch (err) {
      if (err instanceof ApiException && err.statusCode === 422 && !err.errors?.password) {
        setLinkInvalid(true);
      } else if (err instanceof ApiException && err.statusCode === 429) {
        setError(isRTL ? 'محاولات كتير. استنى دقايق وجرب تاني.' : 'Too many attempts. Please wait a few minutes and try again.');
      } else if (err instanceof ApiException && err.errors?.password) {
        setError(err.errors.password[0]);
      } else {
        setError(isRTL ? 'حصلت مشكلة. جرب تاني بعد شوية.' : 'Something went wrong. Please try again in a moment.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const primaryButton = 'w-full mt-5 px-5 py-3 rounded-2xl text-white font-semibold hover:opacity-90';

  return (
    <main className="min-h-[70vh] bg-neutral-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white border border-neutral-200 shadow-sm p-6">
        {done ? (
          <div className="text-center">
            <CheckCircle2 aria-hidden="true" className="mx-auto h-12 w-12" style={{ color: BRAND.primary }} />
            <h1 className="text-xl font-extrabold mt-3">{isRTL ? 'تم تغيير كلمة المرور' : 'Password changed'}</h1>
            <p className="text-neutral-700 mt-2 text-sm">
              {isRTL ? 'تقدر تسجل دخول دلوقتي بكلمة المرور الجديدة.' : 'You can sign in now with your new password.'}
            </p>
            <button
              type="button"
              onClick={() => openAuth({ view: 'login', next: '/' })}
              className={primaryButton}
              style={{ background: BRAND.primary }}
            >
              {isRTL ? 'تسجيل الدخول' : 'Sign in'}
            </button>
          </div>
        ) : linkInvalid ? (
          <div className="text-center">
            <h1 className="text-xl font-extrabold">{isRTL ? 'الرابط ده مش شغال' : 'This link no longer works'}</h1>
            <p className="text-neutral-700 mt-2 text-sm">
              {isRTL
                ? 'رابط تغيير كلمة المرور غير صالح أو انتهت صلاحيته أو اتستخدم قبل كده. اطلب رابط جديد.'
                : 'This reset link is invalid, has expired or was already used. Please ask for a new one.'}
            </p>
            <button
              type="button"
              onClick={() => openAuth({ view: 'forgot' })}
              className={primaryButton}
              style={{ background: BRAND.primary }}
            >
              {isRTL ? 'اطلب رابط جديد' : 'Ask for a new link'}
            </button>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-extrabold">{isRTL ? 'اختار كلمة مرور جديدة' : 'Choose a new password'}</h1>
            <p className="text-neutral-600 mt-1 mb-5 text-sm break-all">{email}</p>
            <form onSubmit={handleSubmit} noValidate className="grid gap-4">
              <PasswordInput
                value={password}
                isRTL={isRTL}
                disabled={isLoading}
                showPassword={showPassword}
                onChange={(v) => {
                  setPassword(v);
                  if (error) setError('');
                }}
                onToggleVisibility={() => setShowPassword((p) => !p)}
                hint={isRTL ? 'على الأقل 6 أحرف.' : 'At least 6 characters.'}
              />
              <label>
                <div className="text-sm font-semibold mb-1">{isRTL ? 'أكد كلمة المرور' : 'Confirm password'}</div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmation}
                  onChange={(e) => {
                    setConfirmation(e.target.value);
                    if (error) setError('');
                  }}
                  autoComplete="new-password"
                  disabled={isLoading}
                  className={`w-full rounded-2xl border border-neutral-300 px-3 py-3 ${isRTL ? 'text-right' : ''}`}
                  style={{ outlineColor: BRAND.primary }}
                />
              </label>

              {error && (
                <div className="text-sm text-red-600 p-3 rounded-xl bg-red-50 border border-red-200" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className={`w-full px-5 py-3 rounded-2xl text-white font-semibold transition-opacity ${
                  isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:opacity-90'
                }`}
                style={{ background: BRAND.primary }}
              >
                {isLoading ? (isRTL ? 'جاري الحفظ...' : 'Saving...') : isRTL ? 'حفظ كلمة المرور' : 'Save password'}
              </button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
