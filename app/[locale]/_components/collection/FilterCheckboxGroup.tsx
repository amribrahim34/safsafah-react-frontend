import type { CheckboxOption } from './filterOptions';

interface FilterCheckboxGroupProps {
  title: string;
  options: CheckboxOption[];
  selectedIds: number[];
  onToggle: (id: number) => void;
  accentColor: string;
}

/** A titled, scrollable list of checkboxes used for brands, categories, skin types and concerns. */
export default function FilterCheckboxGroup({
  title,
  options,
  selectedIds,
  onToggle,
  accentColor,
}: FilterCheckboxGroupProps) {
  return (
    <div>
      <div className="mb-2 text-sm font-bold text-neutral-800">{title}</div>
      <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-xl border border-neutral-200 bg-white p-2.5">
        {options.map((option) => (
          <label
            key={option.id}
            className={`flex cursor-pointer items-center gap-2 text-sm text-neutral-700 ${
              option.isChild ? 'ms-3' : ''
            }`}
          >
            <input
              type="checkbox"
              checked={selectedIds.includes(option.id)}
              onChange={() => onToggle(option.id)}
              style={{ accentColor }}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
