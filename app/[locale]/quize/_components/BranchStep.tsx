'use client';

import type { QuizBranch } from '../_lib/quizState';
import { useQuizText } from '../_hooks/useQuizText';
import ChoiceOption from './ChoiceOption';

interface BranchStepProps {
  selected: QuizBranch | null;
  onSelect: (branch: QuizBranch) => void;
}

const BRANCHES: QuizBranch[] = ['skin', 'hair'];

/** The first step, shown only when hair is on offer: a skin routine or a hair routine. Pick one. */
export default function BranchStep({ selected, onSelect }: BranchStepProps) {
  const { t } = useQuizText();

  return (
    <fieldset className="quiz-step-in space-y-4">
      <legend className="mb-4">
        <h2 tabIndex={-1} className="scroll-mt-24 text-2xl font-bold text-brand-ink outline-none">
          {t('branch.title')}
        </h2>
        <span className="mt-1 block text-sm text-neutral-700">{t('branch.description')}</span>
      </legend>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {BRANCHES.map((branch) => (
          <ChoiceOption
            key={branch}
            type="radio"
            name="quiz-branch"
            variant="row"
            checked={selected === branch}
            onChange={() => onSelect(branch)}
            description={branch === 'hair' ? t('branch.hairDescription') : t('branch.skinDescription')}
          >
            {branch === 'hair' ? t('branch.hair') : t('branch.skin')}
          </ChoiceOption>
        ))}
      </div>
    </fieldset>
  );
}
