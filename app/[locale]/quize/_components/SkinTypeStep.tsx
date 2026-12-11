'use client';

import type { SkinType } from '@/types';
import { useQuizText } from '../_hooks/useQuizText';
import ChoiceOption from './ChoiceOption';

interface SkinTypeStepProps {
  skinTypes: SkinType[];
  selectedSkinType: number | null;
  onSelect: (skinTypeId: number) => void;
}

/** Step 1. Pick one: the page moves on by itself once an answer is chosen. */
export default function SkinTypeStep({ skinTypes, selectedSkinType, onSelect }: SkinTypeStepProps) {
  const { lang, t } = useQuizText();

  return (
    <fieldset className="quiz-step-in space-y-4">
      <legend className="mb-4">
        <h2 tabIndex={-1} className="scroll-mt-24 text-2xl font-bold text-brand-ink outline-none">
          {t('skinType.title')}
        </h2>
        <span className="mt-1 block text-sm text-neutral-700">{t('skinType.description')}</span>
      </legend>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {skinTypes.map((skinType) => (
          <ChoiceOption
            key={skinType.id}
            type="radio"
            name="skin-type"
            variant="row"
            checked={selectedSkinType === skinType.id}
            onChange={() => onSelect(skinType.id)}
            description={lang === 'ar' ? skinType.descriptionAr : skinType.descriptionEn}
          >
            {lang === 'ar' ? skinType.nameAr : skinType.nameEn}
          </ChoiceOption>
        ))}
      </div>
    </fieldset>
  );
}
