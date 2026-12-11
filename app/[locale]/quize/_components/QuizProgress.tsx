'use client';

import { useQuizText } from '../_hooks/useQuizText';

interface QuizProgressProps {
  currentStep: number;
  totalSteps: number;
  /** Lets a shopper jump back to an answered step. */
  onJump: (step: number) => void;
}

/** Three labelled segments instead of a bare percentage: it says what is left, not just how much. */
export default function QuizProgress({ currentStep, totalSteps, onJump }: QuizProgressProps) {
  const { t } = useQuizText();
  const labels = [t('steps.skinType'), t('steps.concerns'), t('steps.preferences')];

  return (
    <nav aria-label={t('progress.label')} className="mb-6">
      <p className="sr-only" role="status">
        {t('progress.stepOf', { current: currentStep + 1, total: totalSteps })}
      </p>
      <ol className="grid grid-cols-3 gap-2">
        {labels.slice(0, totalSteps).map((label, index) => {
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
            <li key={label} aria-current={isCurrent ? 'step' : undefined}>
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
