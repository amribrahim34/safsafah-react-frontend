import type { ReactNode } from 'react';
import { Check } from 'lucide-react';

interface ChoiceOptionProps {
  /** "radio" for pick-one questions, "checkbox" for pick-many. Real inputs, so keyboard and screen readers just work. */
  type: 'radio' | 'checkbox';
  name?: string;
  checked: boolean;
  onChange: () => void;
  /** row: a full-width answer with a description. tile: a short answer in a grid. chip: a compact tag. */
  variant: 'row' | 'tile' | 'chip';
  tone?: 'brand' | 'danger';
  description?: string;
  children: ReactNode;
}

const SHAPE = {
  row: 'min-h-14 rounded-2xl px-4 py-3',
  tile: 'min-h-14 rounded-xl px-3 py-2.5',
  chip: 'min-h-11 rounded-full px-4 py-2',
} as const;

const TONE = {
  brand: {
    on: 'border-brand bg-brand-mint text-brand-ink',
    mark: 'border-brand bg-brand text-white',
    ring: 'peer-focus-visible:ring-brand',
  },
  danger: {
    on: 'border-red-700 bg-red-50 text-red-900',
    mark: 'border-red-700 bg-red-700 text-white',
    ring: 'peer-focus-visible:ring-red-700',
  },
} as const;

/** One answer the shopper can tap. At least 44px tall, with a visible focus ring. */
export default function ChoiceOption({
  type,
  name,
  checked,
  onChange,
  variant,
  tone = 'brand',
  description,
  children,
}: ChoiceOptionProps) {
  const colors = TONE[tone];

  return (
    <label className="relative block cursor-pointer">
      <input
        type={type}
        name={name}
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        className={`flex items-center justify-between gap-3 border-2 text-start font-semibold transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 ${colors.ring} ${SHAPE[variant]} ${
          checked
            ? colors.on
            : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400'
        }`}
      >
        <span className="min-w-0">
          <span className={variant === 'chip' ? 'text-sm' : 'block text-base'}>{children}</span>
          {description && (
            <span className="mt-0.5 block text-sm font-normal leading-relaxed text-neutral-600">
              {description}
            </span>
          )}
        </span>
        {variant !== 'chip' && (
          <span
            aria-hidden="true"
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
              checked ? colors.mark : 'border-neutral-300 bg-white'
            }`}
          >
            {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
          </span>
        )}
        {variant === 'chip' && checked && (
          <Check aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={3} />
        )}
      </span>
    </label>
  );
}
