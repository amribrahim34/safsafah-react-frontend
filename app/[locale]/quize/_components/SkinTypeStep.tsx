'use client';

import type { SkinType } from '@/types';
import type { QuizBranch } from '../_lib/quizState';
import { useQuizText } from '../_hooks/useQuizText';
import ChoiceOption from './ChoiceOption';
import { localizedName } from '@/lib/localized-name';

interface SkinTypeStepProps {
  /** Skin types, or hair types on the hair branch (same shape, same table). */
  skinTypes: SkinType[];
  selectedSkinType: number | null;
  onSelect: (skinTypeId: number) => void;
  /** Which question this is: the skin type (default) or the hair type. */
  branch?: QuizBranch;
}

/** Skin or hair type. Pick one: the page moves on by itself once an answer is chosen. */
export default function SkinTypeStep({
  skinTypes,
  selectedSkinType,
  onSelect,
  branch = 'skin',
}: SkinTypeStepProps) {
  const { lang, t } = useQuizText();
  const isHair = branch === 'hair';

  return (
    <fieldset className="quiz-step-in space-y-4">
      <legend className="mb-4">
        <h2 tabIndex={-1} className="scroll-mt-24 text-2xl font-bold text-brand-ink outline-none">
          {isHair ? t('hairType.title') : t('skinType.title')}
        </h2>
        <span className="mt-1 block text-sm text-neutral-700">
          {isHair ? t('hairType.description') : t('skinType.description')}
        </span>
      </legend>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {skinTypes.map((skinType) => (
          <ChoiceOption
            key={skinType.id}
            type="radio"
            name={isHair ? 'hair-type' : 'skin-type'}
            variant="row"
            checked={selectedSkinType === skinType.id}
            onChange={() => onSelect(skinType.id)}
            description={lang === 'ar' ? skinType.descriptionAr : skinType.descriptionEn}
          >
            {localizedName(skinType, lang)}
          </ChoiceOption>
        ))}
      </div>
    </fieldset>
  );
}
