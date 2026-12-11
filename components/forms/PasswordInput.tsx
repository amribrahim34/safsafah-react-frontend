'use client';

import type { ChangeEvent, ReactNode } from 'react';
import { BRAND } from '@/content/brand';

interface PasswordInputProps {
  value: string;
  isRTL: boolean;
  disabled: boolean;
  showPassword: boolean;
  onChange: (value: string) => void;
  onToggleVisibility: () => void;
  /** Shown opposite the label, e.g. a "Forgot password?" link. */
  labelAction?: ReactNode;
  /** Small helper text under the field, e.g. the minimum length. */
  hint?: string;
}

/** Password field with a show/hide toggle, used by the login and signup forms. */
export default function PasswordInput({
  value,
  isRTL,
  disabled,
  showPassword,
  onChange,
  onToggleVisibility,
  labelAction,
  hint,
}: PasswordInputProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value);
  const label = <div className="text-sm font-semibold mb-1">{isRTL ? 'كلمة المرور' : 'Password'}</div>;

  return (
    <label className="md:col-span-2">
      {labelAction ? (
        <div className="flex items-center justify-between">
          {label}
          {labelAction}
        </div>
      ) : (
        label
      )}
      <div className="relative">
        <input
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={handleChange}
          placeholder="••••••••"
          disabled={disabled}
          className={`w-full rounded-2xl border border-neutral-300 px-3 py-3 ${
            disabled ? 'bg-neutral-50 cursor-not-allowed' : ''
          }`}
          style={{ outlineColor: BRAND.primary }}
        />
        <button
          type="button"
          onClick={onToggleVisibility}
          disabled={disabled}
          className={`absolute top-1/2 -translate-y-1/2 text-sm text-neutral-700 ${
            isRTL ? 'left-3' : 'right-3'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {showPassword ? (isRTL ? 'إخفاء' : 'Hide') : isRTL ? 'إظهار' : 'Show'}
        </button>
      </div>
      {hint && <div className="text-xs text-neutral-600 mt-1">{hint}</div>}
    </label>
  );
}
