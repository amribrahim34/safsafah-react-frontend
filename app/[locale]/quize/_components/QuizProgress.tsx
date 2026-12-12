'use client';

import type { QuizBranch, QuizStep } from '../_lib/quizState';
import { useQuizText } from '../_hooks/useQuizText';

interface QuizProgressProps {
  /** The quiz's steps, in order: three, or four when the skin-or-hair question comes first. */
  steps: readonly QuizStep[];
  currentStep: number;
  /** Names the type step "Skin type" or "Hair type". */
  branch: QuizBranch;
  /** Lets a shopper jump back to an answered step. */
  onJump: (step: number) => void;
}

/** Labelled segments instead of a bare percentage: it says what is left, not just how much. */
export default function QuizProgress({ steps, currentStep, branch, onJump }: QuizProgressProps) {
  const { t } = useQuizText();
  const totalSteps = steps.length;
  const labelOf = (step: QuizStep) => {
    if (step === 'branch') return t('steps.routine');
    if (step === 'type') return branch === 'hair' ? t('steps.hairType') : t('steps.skinType');
    if (step === 'concerns') return t('steps.concerns');
    return t('steps.preferences');
  };

  return (
    <nav aria-label={t('progress.label')} className="mb-6">
      <p className="sr-only" role="status">
        {t('progress.stepOf', { current: currentStep + 1, total: totalSteps })}
      </p>
      <ol className={`grid gap-2 ${totalSteps === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
        {steps.map((step, index) => {
          const label = labelOf(step);
          const isDone = index < currentStep;
          const isCurrent = index === currentStep;
          const content = (
            <>
              <span
                aria-hidden="true"
                className={`block h-1.5 rounded-full transition-colors ${
                  isDone || isCurrent ? 'bg-brand' : 'bg-neutral-200'
                }`}
              />
              <span
                className={`mt-1.5 block text-start text-xs font-semibold ${
                  isCurrent ? 'text-brand-ink' : isDone ? 'text-brand' : 'text-neutral-500'
                }`}
              >
                {label}
              </span>
            </>
          );

          return (
            <li key={step} aria-current={isCurrent ? 'step' : undefined}>
              {isDone ? (
                <button
                  type="button"
                  onClick={() => onJump(index)}
                  className="block min-h-11 w-full rounded-md py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  {content}
                </button>
              ) : (
                <div className="py-2">{content}</div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
