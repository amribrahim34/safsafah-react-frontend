'use client';

import type { ChangeEvent } from 'react';
import { BRAND } from '@/content/brand';
import type { Locale } from '@/lib/locale-navigation';
import GoogleSignInButton from '@/components/auth/GoogleSignInButton';
import PasswordInput from '@/components/forms/PasswordInput';
import type { AuthModalView } from '@/store/slices/authModalSlice';
import TermsCheckbox from './TermsCheckbox';
import { useSignupForm } from './useSignupForm';

const FIELD_CONFIG = {
  name: {
    inputMode: 'text' as const,
    labelAr: 'الاسم بالكامل',
    labelEn: 'Full name',
    placeholder: 'First & last name',
    placeholderAr: 'الاسم الأول واسم العائلة',
  },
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

interface SignupFormProps {
  locale: Locale;
  onSwitchView: (view: AuthModalView) => void;
}

/** Name, email, mobile and password sign-up, with Google on top. Used inside the sign-in window. */
export default function SignupForm({ locale, onSwitchView }: SignupFormProps) {
  const isRTL = locale === 'ar';
  const {
    name,
    email,
    mobile,
    password,
    showPassword,
    agree,
    isLoading,
    displayError,
    handleNameChange,
    handleEmailChange,
    handleMobileChange,
    handlePasswordChange,
    togglePasswordVisibility,
    handleAgreeChange,
    handleSubmit,
  } = useSignupForm(locale);

  return (
    <div>
      <h2 id="auth-modal-title" className="text-2xl font-extrabold">
        {isRTL ? 'إنشاء حساب' : 'Create account'}
      </h2>
      <p className="text-neutral-600 mt-1 mb-5 text-sm">
        {isRTL ? 'سجّل باسمك وبريدك أو رقم موبايلك.' : 'Sign up with your name, email and mobile.'}
      </p>

      <GoogleSignInButton isRTL={isRTL} context="signup" />

              <form
                onSubmit={handleSubmit}
                className="rounded-3xl border border-neutral-200 p-4 bg-white"
              >
                <div className="grid gap-4">
                  {/* Full name (spans 2) */}
                  <label>
                    <div className="text-sm font-semibold mb-1">
                      {isRTL ? FIELD_CONFIG.name.labelAr : FIELD_CONFIG.name.labelEn}
                    </div>
                    <input
                      value={name}
                      onChange={(e: ChangeEvent<HTMLInputElement>) => handleNameChange(e.target.value)}
                      inputMode={FIELD_CONFIG.name.inputMode}
                      placeholder={isRTL ? FIELD_CONFIG.name.placeholderAr : FIELD_CONFIG.name.placeholder}
                      disabled={isLoading}
                      className={`w-full rounded-2xl border border-neutral-300 px-3 py-3 ${
                        isRTL ? 'text-right' : ''
                      } ${isLoading ? 'bg-neutral-50 cursor-not-allowed' : ''}`}
                      style={{ outlineColor: BRAND.primary }}
                    />
                  </label>

                  {/* Email */}
                  <label>
                    <div className="text-sm font-semibold mb-1">
                      {isRTL ? FIELD_CONFIG.email.labelAr : FIELD_CONFIG.email.labelEn}
                    </div>
                    <input
                      value={email}
                      onChange={(e: ChangeEvent<HTMLInputElement>) => handleEmailChange(e.target.value)}
                      inputMode={FIELD_CONFIG.email.inputMode}
                      placeholder={isRTL ? FIELD_CONFIG.email.placeholderAr : FIELD_CONFIG.email.placeholder}
                      disabled={isLoading}
                      className={`w-full rounded-2xl border border-neutral-300 px-3 py-3 ${
                        isRTL ? 'text-right' : ''
                      } ${isLoading ? 'bg-neutral-50 cursor-not-allowed' : ''}`}
                      style={{ outlineColor: BRAND.primary }}
                    />
                  </label>

                  {/* Mobile */}
                  <label>
                    <div className="text-sm font-semibold mb-1">
                      {isRTL ? FIELD_CONFIG.mobile.labelAr : FIELD_CONFIG.mobile.labelEn}
                    </div>
                    <input
                      value={mobile}
                      onChange={(e: ChangeEvent<HTMLInputElement>) => handleMobileChange(e.target.value)}
                      inputMode={FIELD_CONFIG.mobile.inputMode}
                      placeholder={isRTL ? FIELD_CONFIG.mobile.placeholderAr : FIELD_CONFIG.mobile.placeholder}
                      disabled={isLoading}
                      className={`w-full rounded-2xl border border-neutral-300 px-3 py-3 ${
                        isRTL ? 'text-right' : ''
                      } ${isLoading ? 'bg-neutral-50 cursor-not-allowed' : ''}`}
                      style={{ outlineColor: BRAND.primary }}
                    />
                  </label>

                  {/* Password (spans 2) */}
                  <PasswordInput
                    value={password}
                    isRTL={isRTL}
                    disabled={isLoading}
                    showPassword={showPassword}
                    onChange={handlePasswordChange}
                    onToggleVisibility={togglePasswordVisibility}
                    hint={isRTL ? 'على الأقل 6 أحرف.' : 'At least 6 characters.'}
                  />
                </div>

                <TermsCheckbox
                  checked={agree}
                  isRTL={isRTL}
                  disabled={isLoading}
                  onChange={handleAgreeChange}
                />

                {displayError && (
                  <div
                    className="text-sm text-red-600 mt-2 p-3 rounded-xl bg-red-50 border border-red-200"
                    role="alert"
                  >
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
                    ? isRTL ? 'جاري إنشاء الحساب...' : 'Creating account...'
                    : isRTL ? 'إنشاء حساب' : 'Create account'}
                </button>

                <div className="text-sm text-neutral-700 mt-3">
                  {isRTL ? 'لديك حساب؟' : 'Already have an account?'}{' '}
                  <button
                    type="button"
                    onClick={() => onSwitchView('login')}
                    className="font-semibold"
                    style={{ color: BRAND.primary }}
                  >
                    {isRTL ? 'تسجيل الدخول' : 'Sign in'}
                  </button>
                </div>
              </form>
    </div>
  );
}
