'use client';

import type { ChangeEvent } from 'react';
import { BRAND } from '@/content/brand';
import type { Locale } from '@/lib/locale-navigation';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import PasswordInput from '@/components/forms/PasswordInput';
import type { AuthModalView } from '@/store/slices/authModalSlice';
import LoginModePills from './LoginModePills';
import { useLoginForm } from './useLoginForm';

const IDENTIFIER_CONFIG = {
  email: {
    inputMode: 'email' as const,
    labelAr: 'البريد الإلكتروني',
    labelEn: 'Email',
    placeholder: 'name@example.com',
    placeholderAr: 'name@example.com',
  },
  mobile: {
    inputMode: 'tel' as const,
    labelAr: 'رقم الموبايل',
    labelEn: 'Mobile number',
    placeholder: '01xxxxxxxxx or +201xxxxxxxxx',
    placeholderAr: '01xxxxxxxxx أو +201xxxxxxxxx',
  },
};

interface LoginFormProps {
  locale: Locale;
  onSwitchView: (view: AuthModalView) => void;
}

/** Email or mobile + password sign-in, with Google on top. Used inside the sign-in window. */
export default function LoginForm({ locale, onSwitchView }: LoginFormProps) {
  const isRTL = locale === 'ar';
  const {
    mode,
    identifier,
    password,
    showPassword,
    isLoading,
    displayError,
    handleModeChange,
    handleIdentifierChange,
    handlePasswordChange,
    togglePasswordVisibility,
    handleSubmit,
  } = useLoginForm(locale);

  const config = IDENTIFIER_CONFIG[mode];

  return (
    <div>
      <h2 id="auth-modal-title" className="text-2xl font-extrabold">
        {isRTL ? 'مرحباً بعودتك!' : 'Welcome back!'}
      </h2>
      <p className="text-neutral-600 mt-1 mb-5 text-sm">
        {isRTL
          ? 'سجّل دخولك للوصول إلى طلباتك، قائمة الرغبات، وعروضك الحصرية.'
          : 'Sign in to access your orders, wishlist, and exclusive member deals.'}
      </p>

      <GoogleSignInButton isRTL={isRTL} context="signin" />

      <LoginModePills mode={mode} isRTL={isRTL} disabled={isLoading} onModeChange={handleModeChange} />

      <form onSubmit={handleSubmit} className="rounded-3xl border border-neutral-200 p-4 bg-white" noValidate>
        <div className="grid gap-4">
          <label>
            <div className="text-sm font-semibold mb-1">{isRTL ? config.labelAr : config.labelEn}</div>
            <input
              value={identifier}
              onChange={(e: ChangeEvent<HTMLInputElement>) => handleIdentifierChange(e.target.value)}
              inputMode={config.inputMode}
              autoComplete={mode === 'email' ? 'email' : 'tel'}
              placeholder={isRTL ? config.placeholderAr : config.placeholder}
              disabled={isLoading}
              className={`w-full rounded-2xl border border-neutral-300 px-3 py-3 ${isRTL ? 'text-right' : ''} ${
                isLoading ? 'bg-neutral-50 cursor-not-allowed' : ''
              }`}
              style={{ outlineColor: BRAND.primary }}
            />
          </label>

          <PasswordInput
            value={password}
            isRTL={isRTL}
            disabled={isLoading}
            showPassword={showPassword}
            onChange={handlePasswordChange}
            onToggleVisibility={togglePasswordVisibility}
            labelAction={
              <button
                type="button"
                onClick={() => onSwitchView('forgot')}
                className="text-xs underline text-neutral-700"
              >
                {isRTL ? 'نسيت كلمة المرور؟' : 'Forgot password?'}
              </button>
            }
          />
        </div>

        {displayError && (
          <div className="text-sm text-red-600 mt-3 p-3 rounded-xl bg-red-50 border border-red-200" role="alert">
            {displayError}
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
          {isLoading
            ? isRTL ? 'جاري تسجيل الدخول...' : 'Signing in...'
            : isRTL ? 'تسجيل الدخول' : 'Sign in'}
        </button>

        <div className="text-xs text-neutral-600 mt-2">
          {isRTL ? 'بالمتابعة أنت توافق على الشروط وسياسة الخصوصية.' : 'By continuing you agree to the Terms & Privacy Policy.'}
        </div>
      </form>

      <div className="mt-4 text-sm">
        {isRTL ? 'لا تملك حسابًا؟' : "Don't have an account?"}{' '}
        <button type="button" onClick={() => onSwitchView('signup')} className="font-bold" style={{ color: BRAND.primary }}>
          {isRTL ? 'إنشاء حساب' : 'Create one'}
        </button>
      </div>
    </div>
  );
}
