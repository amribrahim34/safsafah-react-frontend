'use client';

import type { SkinConcern } from '@/types';
import { toggleId, type QuizBranch } from '../_lib/quizState';
import { useQuizText } from '../_hooks/useQuizText';
import ChoiceOption from './ChoiceOption';
import { localizedName } from '@/lib/localized-name';

interface SkinConcernsStepProps {
  /** Skin concerns, or hair concerns on the hair branch (same shape, same table). */
  skinConcerns: SkinConcern[];
  selectedConcerns: number[];
  onChange: (concernIds: number[]) => void;
  /** Which question this is: skin concerns (default) or hair concerns. */
  branch?: QuizBranch;
}

/** Skin or hair concerns. Pick as many as apply. */
export default function SkinConcernsStep({
  skinConcerns,
  selectedConcerns,
  onChange,
  branch = 'skin',
}: SkinConcernsStepProps) {
  const { lang, t } = useQuizText();
  const isHair = branch === 'hair';

  return (
    <fieldset className="quiz-step-in space-y-4">
      <legend className="mb-4">
        <h2 tabIndex={-1} className="scroll-mt-24 text-2xl font-bold text-brand-ink outline-none">
          {isHair ? t('hairConcerns.title') : t('skinConcerns.title')}
        </h2>
        <span className="mt-1 block text-sm text-neutral-700">
          {isHair ? t('hairConcerns.description') : t('skinConcerns.description')}
        </span>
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
            {localizedName(concern, lang)}
          </ChoiceOption>
        ))}
      </div>

      <p aria-live="polite" className="min-h-5 text-sm font-medium text-brand">
        {selectedConcerns.length > 0 && t('skinConcerns.selected', { count: selectedConcerns.length })}
      </p>
    </fieldset>
  );
}
