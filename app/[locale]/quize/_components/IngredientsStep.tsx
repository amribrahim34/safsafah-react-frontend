'use client';

import { useId, useState, type KeyboardEvent } from 'react';
import { Search, X } from 'lucide-react';
import { ALLERGIES_MAX, filterByName, type QuizBranch } from '../_lib/quizState';
import { useQuizText } from '../_hooks/useQuizText';
import ChoiceOption from './ChoiceOption';
import { localizedName } from '@/lib/localized-name';

interface IngredientsStepProps {
  ingredients: { id: number; nameAr: string; nameEn: string }[];
  selectedPreferred: number[];
  selectedAvoided: number[];
  allergies: string;
  onTogglePreferred: (id: number) => void;
  onToggleAvoided: (id: number) => void;
  onAllergiesChange: (value: string) => void;
  /** Only changes the heading: the ingredient question is the same for skin and hair. */
  branch?: QuizBranch;
}

type Tab = 'preferred' | 'avoided';

/** The last step, on both branches. Optional: the primary button works with nothing chosen here. */
export default function IngredientsStep({
  ingredients,
  selectedPreferred,
  selectedAvoided,
  allergies,
  onTogglePreferred,
  onToggleAvoided,
  onAllergiesChange,
  branch = 'skin',
}: IngredientsStepProps) {
  const { lang, t } = useQuizText();
  const [tab, setTab] = useState<Tab>('preferred');
  const [query, setQuery] = useState('');
  const baseId = useId();

  const isAvoid = tab === 'avoided';
  const selected = isAvoid ? selectedAvoided : selectedPreferred;
  const onToggle = isAvoid ? onToggleAvoided : onTogglePreferred;
  const nameOf = (i: { nameAr: string; nameEn: string }) => localizedName(i, lang);
  const visible = filterByName(ingredients, query);
  const nearLimit = allergies.length >= ALLERGIES_MAX * 0.9;

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'preferred', label: t('ingredients.preferred'), count: selectedPreferred.length },
    { id: 'avoided', label: t('ingredients.avoided'), count: selectedAvoided.length },
  ];

  // With two tabs, either arrow key switches to the other one, in both reading directions.
  const onTabKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      setTab((current) => (current === 'preferred' ? 'avoided' : 'preferred'));
    }
  };

  return (
    <div className="quiz-step-in space-y-5">
      <div>
        <h2 tabIndex={-1} className="scroll-mt-24 text-2xl font-bold text-brand-ink outline-none">
          {branch === 'hair' ? t('ingredients.titleHair') : t('ingredients.title')}
        </h2>
        <p className="mt-1 text-sm text-neutral-700">{t('ingredients.description')}</p>
      </div>

      <div
        role="tablist"
        aria-label={t('ingredients.tabsLabel')}
        onKeyDown={onTabKeyDown}
        className="grid grid-cols-2 gap-1 rounded-xl bg-neutral-100 p-1"
      >
        {tabs.map(({ id, label, count }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`${baseId}-tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`${baseId}-panel`}
            tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
              tab === id
                ? id === 'avoided'
                  ? 'bg-white text-red-800 shadow-sm'
                  : 'bg-white text-brand-ink shadow-sm'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            {label}
            {count > 0 && (
              <span
                className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs text-white ${
                  id === 'avoided' ? 'bg-red-700' : 'bg-brand'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${tab}`}
        className="space-y-3"
      >
        <div className="relative">
          <label htmlFor={`${baseId}-search`} className="sr-only">
            {t('ingredients.searchLabel')}
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500"
          />
          <input
            id={`${baseId}-search`}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('ingredients.searchPlaceholder')}
            enterKeyHint="search"
            autoComplete="off"
            className="h-12 w-full rounded-xl border border-neutral-300 bg-white ps-10 pe-11 text-base outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t('ingredients.clearSearch')}
              className="absolute end-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-neutral-600 hover:bg-neutral-100"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
        </div>

        {ingredients.length === 0 ? (
          <p className="py-4 text-sm text-neutral-700">{t('ingredients.empty')}</p>
        ) : visible.length === 0 ? (
          <p role="status" className="py-4 text-sm text-neutral-700">
            {t('ingredients.noMatches', { query: query.trim() })}
          </p>
        ) : (
          <div className="flex max-h-80 flex-wrap gap-2 overflow-y-auto overscroll-contain p-1">
            {visible.map((ingredient) => (
              <ChoiceOption
                key={`${tab}-${ingredient.id}`}
                type="checkbox"
                variant="chip"
                tone={isAvoid ? 'danger' : 'brand'}
                checked={selected.includes(ingredient.id)}
                onChange={() => onToggle(ingredient.id)}
              >
                {nameOf(ingredient)}
              </ChoiceOption>
            ))}
          </div>
        )}
      </div>

      <div>
        <label
          htmlFor={`${baseId}-allergies`}
          className="mb-2 block text-sm font-semibold text-neutral-800"
        >
          {t('ingredients.allergiesLabel')}
        </label>
        <textarea
          id={`${baseId}-allergies`}
          value={allergies}
          onChange={(e) => onAllergiesChange(e.target.value)}
          placeholder={t('ingredients.allergiesPlaceholder')}
          maxLength={ALLERGIES_MAX}
          rows={3}
          className="w-full resize-none rounded-xl border border-neutral-300 px-4 py-3 text-base outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand"
        />
        <p
          className={`mt-1 text-end text-xs ${nearLimit ? 'font-semibold text-amber-700' : 'text-neutral-600'}`}
        >
          {t('ingredients.allergiesCount', { count: allergies.length, max: ALLERGIES_MAX })}
        </p>
      </div>
    </div>
  );
}
