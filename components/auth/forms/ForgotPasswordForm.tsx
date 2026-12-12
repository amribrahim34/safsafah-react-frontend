'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { MailCheck } from 'lucide-react';
import { BRAND } from '@/content/brand';
import type { Locale } from '@/lib/locale-navigation';
import { authService } from '@/lib/api/services/auth.service';
import { ApiException } from '@/lib/api/client';
import type { AuthModalView } from '@/store/slices/authModalSlice';
import LoginModePills from './LoginModePills';

type Mode = 'email' | 'mobile';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^(01|\+201)[0-9]{8,10}$/;

interface ForgotPasswordFormProps {
  locale: Locale;
  onSwitchView: (view: AuthModalView) => void;
}

/**
 * Asks for a reset link by email or mobile. The link always goes to the account's email,
 * and the answer never says whether an account exists.
 */
export default function ForgotPasswordForm({ locale, onSwitchView }: ForgotPasswordFormProps) {
  const isRTL = locale === 'ar';
  const [mode, setMode] = useState<Mode>('email');
  const [identifier, setIdentifier] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const value = identifier.trim();

    if (mode === 'email' && !EMAIL_REGEX.test(value)) {
      setError(isRTL ? 'أدخل بريدًا إلكترونيًا صحيحًا' : 'Enter a valid email address');
      return;
    }
    if (mode === 'mobile' && !MOBILE_REGEX.test(value)) {
      setError(isRTL ? 'أدخل رقم موبايل صحيحًا' : 'Enter a valid mobile number');
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      await authService.forgotPassword(mode === 'email' ? { email: value, locale } : { mobile: value, locale });
      setSent(true);
    } catch (err) {
      if (err instanceof ApiException && err.statusCode === 429) {
        setError(isRTL ? 'محاولات كتير. استنى دقايق وجرب تاني.' : 'Too many attempts. Please wait a few minutes and try again.');
      } else if (err instanceof ApiException && err.statusCode === 422) {
        setError(mode === 'email'
          ? isRTL ? 'أدخل بريدًا إلكترونيًا صحيحًا' : 'Enter a valid email address'
          : isRTL ? 'أدخل رقم موبايل صحيحًا' : 'Enter a valid mobile number');
      } else {
        setError(isRTL ? 'حصلت مشكلة. جرب تاني بعد شوية.' : 'Something went wrong. Please try again in a moment.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="text-center py-2">
        <MailCheck aria-hidden="true" className="mx-auto h-12 w-12" style={{ color: BRAND.primary }} />
        <h2 id="auth-modal-title" className="text-xl font-extrabold mt-3">
          {isRTL ? 'شوف بريدك الإلكتروني' : 'Check your email'}
        </h2>
        <p className="text-neutral-700 mt-2 text-sm leading-relaxed">
          {isRTL
            ? 'لو فيه حساب بالبيانات دي وعليه بريد إلكتروني، بعتناله رابط لتغيير كلمة المرور. الرابط شغال لمدة ساعة.'
            : 'If an account matches and has an email address, we sent it a link to reset the password. The link works for one hour.'}
        </p>
        <p className="text-neutral-500 mt-2 text-xs leading-relaxed">
          {isRTL
            ? 'مالقيتوش؟ بص في الرسائل غير المرغوب فيها (Spam). لو حسابك اتعمل برقم الموبايل بس من غير إيميل، تواصل معانا من صفحة اتصل بنا.'
            : "Can't find it? Check your spam folder. If your account only has a mobile number and no email, contact us from the Contact page."}
        </p>
        <button
          type="button"
          onClick={() => onSwitchView('login')}
          className="w-full mt-5 px-5 py-3 rounded-2xl text-white font-semibold hover:opacity-90"
          style={{ background: BRAND.primary }}
        >
          {isRTL ? 'رجوع لتسجيل الدخول' : 'Back to sign in'}
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 id="auth-modal-title" className="text-2xl font-extrabold">
        {isRTL ? 'نسيت كلمة المرور؟' : 'Forgot your password?'}
      </h2>
      <p className="text-neutral-600 mt-1 mb-5 text-sm">
        {isRTL
          ? 'اكتب بريدك أو رقم موبايلك، وهنبعتلك رابط على بريدك تختار بيه كلمة مرور جديدة.'
          : "Enter your email or mobile number and we'll email you a link to choose a new password."}
      </p>

      <LoginModePills
        mode={mode}
        isRTL={isRTL}
        disabled={isLoading}
        onModeChange={(m) => {
          setMode(m);
          setIdentifier('');
          setError('');
        }}
      />

      <form onSubmit={handleSubmit} className="rounded-3xl border border-neutral-200 p-4 bg-white" noValidate>
        <label className="block">
          <div className="text-sm font-semibold mb-1">
            {mode === 'email' ? (isRTL ? 'البريد الإلكتروني' : 'Email') : isRTL ? 'رقم الموبايل' : 'Mobile number'}
          </div>
          <input
            value={identifier}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              setIdentifier(e.target.value);
              if (error) setError('');
            }}
            inputMode={mode === 'email' ? 'email' : 'tel'}
            autoComplete={mode === 'email' ? 'email' : 'tel'}
            placeholder={mode === 'email' ? 'name@example.com' : isRTL ? '01xxxxxxxxx أو +201xxxxxxxxx' : '01xxxxxxxxx or +201xxxxxxxxx'}
            disabled={isLoading}
            className={`w-full rounded-2xl border border-neutral-300 px-3 py-3 ${isRTL ? 'text-right' : ''} ${
              isLoading ? 'bg-neutral-50 cursor-not-allowed' : ''
            }`}
            style={{ outlineColor: BRAND.primary }}
          />
        </label>

        {error && (
          <div className="text-sm text-red-600 mt-3 p-3 rounded-xl bg-red-50 border border-red-200" role="alert">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className={`w-full mt-4 px-5 py-3 rounded-2xl text-white font-semibold transition-opacity ${
            isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:opacity-90'
          }`}
          style={{ background: BRAND.primary }}
        >
          {isLoading ? (isRTL ? 'جاري الإرسال...' : 'Sending...') : isRTL ? 'ابعت رابط التغيير' : 'Send reset link'}
        </button>
      </form>

      <div className="mt-4 text-sm">
        <button type="button" onClick={() => onSwitchView('login')} className="font-bold" style={{ color: BRAND.primary }}>
          {isRTL ? 'رجوع لتسجيل الدخول' : 'Back to sign in'}
        </button>
      </div>
    </div>
  );
}
