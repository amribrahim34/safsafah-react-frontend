import React, { useId } from "react";

interface FormTextareaProps {
  label: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLTextAreaElement>;
  onBlur?: React.FocusEventHandler<HTMLTextAreaElement>;
  error?: string;
  placeholder?: string;
  className?: string;
  minHeight?: string;
  disabled?: boolean;
  autoComplete?: string;
  name?: string;
  /** Stable id so the page can focus the first invalid field. */
  id?: string;
}

/**
 * Reusable form textarea component with validation support
 */
export default function FormTextarea({
  label,
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  className = "",
  minHeight = "80px",
  disabled = false,
  autoComplete,
  name,
  id,
}: FormTextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const errorId = `${textareaId}-error`;

  return (
    <div className="block mb-3">
      <label htmlFor={textareaId} className="block text-sm font-semibold mb-1">
        {label}
      </label>
      <textarea
        id={textareaId}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        disabled={disabled}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`w-full rounded-2xl border px-3 py-2 ${
          error ? "border-red-500" : "border-neutral-300"
        } ${disabled ? "bg-neutral-100 cursor-not-allowed" : ""} ${className}`}
        style={{ minHeight }}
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
