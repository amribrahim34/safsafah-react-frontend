'use client';

import { ChevronLeft, Loader2 } from 'lucide-react';
import { useQuizText } from '../_hooks/useQuizText';
import StickyBar from './StickyBar';

interface QuizNavigationProps {
  showBack: boolean;
  onBack: () => void;
  onNext: () => void;
  nextLabel?: string;
  /** The step still needs an answer: Next is disabled and `hint` says why. */
  nextDisabled?: boolean;
  hint?: string;
  /** A form-level problem, such as the profile not saving. */
  error?: string | null;
  isLoading: boolean;
}

export default function QuizNavigation({
  showBack,
  onBack,
  onNext,
  nextLabel,
  nextDisabled = false,
  hint,
  error,
  isLoading,
}: QuizNavigationProps) {
  const { t } = useQuizText();

  return (
    <StickyBar>
      {error ? (
        <p
          role="alert"
          className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-800"
        >
          {error}
        </p>
      ) : (
        hint &&
        nextDisabled && (
          <p id="quiz-step-hint" role="status" className="mb-3 text-sm text-neutral-700">
            {hint}
          </p>
        )
      )}
      <div className="flex gap-3">
        {showBack && (
          <button
            type="button"
            onClick={onBack}
            disabled={isLoading}
            className="inline-flex h-12 items-center gap-1 rounded-xl border-2 border-brand ps-3 pe-5 font-semibold text-brand transition-colors hover:bg-brand-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50"
          >
            <ChevronLeft aria-hidden="true" className="h-5 w-5 rtl:rotate-180" />
            {t('navigation.back')}
          </button>
        )}
        <button
          type="button"
          onClick={onNext}
          disabled={isLoading || nextDisabled}
          aria-describedby={nextDisabled && hint ? 'quiz-step-hint' : undefined}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-6 font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-600"
        >
          {isLoading ? (
            <>
              <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              {t('navigation.saving')}
            </>
          ) : (
            nextLabel || t('navigation.next')
          )}
        </button>
      </div>
    </StickyBar>
  );
}
