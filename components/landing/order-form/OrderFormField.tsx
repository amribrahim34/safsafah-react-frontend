import React from 'react';
import { FieldError, inputCls } from '../BundleSelector';

interface OrderFormFieldProps {
  /** Short key used for the input and error ids, e.g. "phone". */
  name: 'name' | 'phone' | 'address';
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  placeholder: string;
  type?: 'text' | 'tel';
  autoComplete: string;
  /** Extra input attributes for phone numbers. */
  phone?: boolean;
}

/** A labelled text input with its validation message, as used in the landing order form. */
export function OrderFormField({
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  type = 'text',
  autoComplete,
  phone = false,
}: OrderFormFieldProps) {
  const inputId = `lg-field-${name}`;
  const errorId = `lg-err-${name}`;

  return (
    <div>
      <label htmlFor={inputId} className="block text-xs font-semibold text-neutral-700 mb-1">
        {label}
      </label>
      <input
        id={inputId}
        type={type}
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        autoComplete={autoComplete}
        {...(phone ? { dir: 'ltr', inputMode: 'tel' as const } : {})}
        className={inputCls(!!error)}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}
