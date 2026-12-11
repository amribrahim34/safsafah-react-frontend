'use client';

import type { SkinConcern } from '@/types';
import { toggleId } from '../_lib/quizState';
import { useQuizText } from '../_hooks/useQuizText';
import ChoiceOption from './ChoiceOption';

interface SkinConcernsStepProps {
  skinConcerns: SkinConcern[];
  selectedConcerns: number[];
  onChange: (concernIds: number[]) => void;
}

/** Step 2. Pick as many as apply. */
export default function SkinConcernsStep({
  skinConcerns,
  selectedConcerns,
  onChange,
}: SkinConcernsStepProps) {
  const { lang, t } = useQuizText();

  return (
    <fieldset className="quiz-step-in space-y-4">
      <legend className="mb-4">
        <h2 tabIndex={-1} className="scroll-mt-24 text-2xl font-bold text-brand-ink outline-none">
          {t('skinConcerns.title')}
        </h2>
        <span className="mt-1 block text-sm text-neutral-700">{t('skinConcerns.description')}</span>
      </legend>

      <div className="grid grid-cols-2 gap-2.5">
        {skinConcerns.map((concern) => (
          <ChoiceOption
            key={concern.id}
            type="checkbox"
            variant="tile"
            checked={selectedConcerns.includes(concern.id)}
            onChange={() => onChange(toggleId(selectedConcerns, concern.id))}
          >
            {lang === 'ar' ? concern.nameAr : concern.nameEn}
          </ChoiceOption>
        ))}
      </div>

      <p aria-live="polite" className="min-h-5 text-sm font-medium text-brand">
        {selectedConcerns.length > 0 && t('skinConcerns.selected', { count: selectedConcerns.length })}
      </p>
    </fieldset>
  );
}
