'use client';

import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { getFixedT } from '@/lib/i18n-helpers';
import type { FilterOption } from '@/types/api/catalog-filters.types';
import { localizedName } from '@/lib/localized-name';

interface BrandTokens {
  primary: string;
  dark: string;
  light: string;
}

interface MobileQuickFiltersProps {
  lang: string;
  brand: BrandTokens;
  skinTypes: FilterOption[];
  skinConcerns: FilterOption[];
  selectedSkinTypeIds: number[];
  selectedSkinConcernIds: number[];
  isLoadingFilters: boolean;
  extraActiveCount: number;
  totalActiveCount: number;
  onToggleSkinType: (id: number) => void;
  onClearSkinTypes: () => void;
  onToggleSkinConcern: (id: number) => void;
  onClearSkinConcerns: () => void;
  onOpenDrawer: () => void;
  onClearAll: () => void;
}

interface ChipFilterRowProps {
  label: string;
  allLabel: string;
  options: FilterOption[];
  selectedIds: number[];
  isRTL: boolean;
  isLoading: boolean;
  brandPrimary: string;
  onToggle: (id: number) => void;
  onClear: () => void;
}

const SKELETON_WIDTHS = ['w-14', 'w-20', 'w-24', 'w-16', 'w-20'];

const getOptionLabel = (option: FilterOption, isRTL: boolean): string =>
  localizedName(option, isRTL ? 'ar' : 'en');

/** Single horizontal scroll strip of filter chips with an "All" reset pill. */
const ChipFilterRow = ({
  label,
  allLabel,
  options,
  selectedIds,
  isRTL,
  isLoading,
  brandPrimary,
  onToggle,
  onClear,
}: ChipFilterRowProps) => {
  const validOptions = options.filter((option) => getOptionLabel(option, isRTL).trim().length > 0);

  if (!isLoading && validOptions.length === 0) {
    return null;
  }

  const isAllSelected = selectedIds.length === 0;

  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1.5 px-0.5">
        <span className="text-[11px] font-bold text-neutral-500">{label}</span>
        {selectedIds.length > 0 && (
          <span
            className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white"
            style={{ backgroundColor: brandPrimary }}
          >
            {selectedIds.length}
          </span>
        )}
      </div>

      <div
        role="group"
        aria-label={label}
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-2.5 px-2.5 pb-0.5"
      >
        {isLoading && validOptions.length === 0 ? (
          SKELETON_WIDTHS.map((widthClass, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className={`h-[34px] ${widthClass} shrink-0 animate-pulse rounded-full bg-neutral-100`}
            />
          ))
        ) : (
          <>
            <button
              type="button"
              aria-pressed={isAllSelected}
              onClick={onClear}
              className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-[0.97] ${
                isAllSelected
                  ? 'border-brand/25 bg-brand-mint text-brand-dark font-bold'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300'
              }`}
            >
              {allLabel}
            </button>

            {validOptions.map((option) => {
              const optionLabel = getOptionLabel(option, isRTL);
              const isSelected = selectedIds.includes(option.id);
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onToggle(option.id)}
                  className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-[0.97] ${
                    isSelected
                      ? 'border-transparent text-white shadow-xs font-bold'
                      : 'border-neutral-200 bg-white text-neutral-800 hover:border-brand/40'
                  }`}
                  style={isSelected ? { backgroundColor: brandPrimary } : undefined}
                >
                  {optionLabel}
                </button>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
};

/** Mobile quick-filter strip placed directly under the search bar: skin type + skin concern chips and a "More filters" drawer trigger. */
const MobileQuickFilters = ({
  lang,
  brand,
  skinTypes,
  skinConcerns,
  selectedSkinTypeIds,
  selectedSkinConcernIds,
  isLoadingFilters,
  extraActiveCount,
  totalActiveCount,
  onToggleSkinType,
  onClearSkinTypes,
  onToggleSkinConcern,
  onClearSkinConcerns,
  onOpenDrawer,
  onClearAll,
}: MobileQuickFiltersProps) => {
  const isRTL = lang === 'ar';
  const t = getFixedT(lang, 'catalog');

  const rows = [
    {
      key: 'skinTypes',
      label: t('catalogPage.skinTypesLabel'),
      options: skinTypes,
      selectedIds: selectedSkinTypeIds,
      onToggle: onToggleSkinType,
      onClear: onClearSkinTypes,
    },
    {
      key: 'skinConcerns',
      label: t('catalogPage.skinConcernsLabel'),
      options: skinConcerns,
      selectedIds: selectedSkinConcernIds,
      onToggle: onToggleSkinConcern,
      onClear: onClearSkinConcerns,
    },
  ];

  return (
    <div className="md:hidden border-b border-neutral-100 bg-white">
      <div className="mx-auto max-w-7xl space-y-2.5 px-2.5 pb-3 pt-1.5 sm:px-4">
        {rows.map((row) => (
          <ChipFilterRow
            key={row.key}
            label={row.label}
            allLabel={t('catalogPage.allOption')}
            options={row.options}
            selectedIds={row.selectedIds}
            isRTL={isRTL}
            isLoading={isLoadingFilters}
            brandPrimary={brand.primary}
            onToggle={row.onToggle}
            onClear={row.onClear}
          />
        ))}

        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={onOpenDrawer}
            className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg border border-brand/35 bg-brand-mint/70 px-4 py-2 text-xs font-bold text-brand-ink transition-all hover:bg-brand-mint active:scale-[0.99]"
          >
            <SlidersHorizontal className="h-4 w-4 text-brand" aria-hidden="true" />
            <span>{t('catalogPage.moreFilters')}</span>
            {extraActiveCount > 0 && (
              <span
                className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-white"
                style={{ backgroundColor: brand.primary }}
              >
                {extraActiveCount}
              </span>
            )}
          </button>

          {totalActiveCount > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-600 transition-colors hover:bg-red-100 active:scale-[0.98]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('catalogPage.clearAll')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MobileQuickFilters;
