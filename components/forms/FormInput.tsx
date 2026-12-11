import React, { useId } from "react";

interface FormInputProps {
  label: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  error?: string;
  placeholder?: string;
  type?: React.HTMLInputTypeAttribute;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  className?: string;
  /** Lets the browser and password managers fill the field (name, tel, street-address…). */
  autoComplete?: string;
  name?: string;
  /** Stable id so the page can focus the first invalid field. */
  id?: string;
  dir?: "ltr" | "rtl";
}

export default function FormInput({
  label,
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  type = "text",
  inputMode,
  className = "",
  autoComplete,
  name,
  id,
  dir,
}: FormInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="block mb-3">
      <label htmlFor={inputId} className="block text-sm font-semibold mb-1">
        {label}
      </label>
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        inputMode={inputMode}
        autoComplete={autoComplete}
        dir={dir}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`w-full min-h-11 rounded-2xl border px-3 py-2 ${
          error ? "border-red-500" : "border-neutral-300"
        } ${className}`}
        placeholder={placeholder}
      />
      {error && (
        <div id={errorId} role="alert" className="text-xs text-red-600 mt-1">
          {error}
        </div>
      )}
    </div>
  );
}
