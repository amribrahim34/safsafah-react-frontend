'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BRAND } from '@/content/brand';
import FloatingCart from '@/components/appchrome/FloatingCart';
import { useIsClient } from '@/hooks/useIsClient';
import { useAppSelector } from '@/store/hooks';
import type { BeautyQuestionnaireOptions } from '@/types/models/beauty-profile';
import { useBeautyProfileSubmit, useBeautyQuestionnaire } from '../_hooks/useBeautyQuestionnaire';
import { useQuizText } from '../_hooks/useQuizText';
import {
  DRAFT_STORAGE_KEY,
  EMPTY_FORM,
  TOTAL_STEPS,
  firstInvalidStep,
  hasAnswers,
  isStepValid,
  parseDraft,
  serializeDraft,
  togglePreferred,
  toggleAvoided,
  type QuizFormData,
} from '../_lib/quizState';
import IngredientsStep from './IngredientsStep';
import QuizError from './QuizError';
import QuizLoader from './QuizLoader';
import QuizNavigation from './QuizNavigation';
import QuizProgress from './QuizProgress';
import QuizResults from './QuizResults';
import SkinConcernsStep from './SkinConcernsStep';
import SkinTypeStep from './SkinTypeStep';

/** After picking a skin type, wait a beat so the choice is seen before the next question. */
const AUTO_ADVANCE_MS = 260;

interface QuizClientProps {
  /** The questions, fetched on the server. Null when that failed: the browser then tries itself. */
  initialOptions: BeautyQuestionnaireOptions | null;
}

export default function QuizClient({ initialOptions }: QuizClientProps) {
  const { t } = useQuizText();
  const { data: options, loading, error, retry } = useBeautyQuestionnaire(initialOptions);
  const { submitProfile, loading: submitting, error: submitError, reset: resetSubmit } =
    useBeautyProfileSubmit();

  // The signed-in state only exists in the browser, so hold it back until after hydration.
  const mounted = useIsClient();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated) && mounted;

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<QuizFormData>(EMPTY_FORM);
  const [stage, setStage] = useState<'questions' | 'results'>('questions');
  const [saved, setSaved] = useState(false);
  const [restored, setRestored] = useState(false);

  const stepRef = useRef<HTMLDivElement>(null);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    advanceTimer.current = null;
  }, []);

  // Bring back answers from before a refresh, or before the shopper went off to sign in.
  useEffect(() => {
    const draft = parseDraft(window.sessionStorage.getItem(DRAFT_STORAGE_KEY));
    if (draft && hasAnswers(draft.form)) {
      // Reading browser storage once on mount is what this effect is for.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm(draft.form);
      setStep(draft.step);
    }
    setRestored(true);
    return clearAdvanceTimer;
  }, [clearAdvanceTimer]);

  // Keep the draft up to date so a refresh or a detour to sign-in loses nothing.
  useEffect(() => {
    if (!restored || (stage === 'results' && saved)) return;
    if (hasAnswers(form)) {
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, serializeDraft({ step, form }));
    }
  }, [restored, form, step, stage, saved]);

  // Moving between steps puts focus on the new heading and brings it into view.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    stepRef.current?.querySelector<HTMLElement>('h2')?.focus();
  }, [step, stage]);

  const goToStep = useCallback(
    (next: number) => {
      clearAdvanceTimer();
      resetSubmit();
      setStep(Math.min(Math.max(next, 0), TOTAL_STEPS - 1));
    },
    [clearAdvanceTimer, resetSubmit],
  );

  const handleSkinTypeSelect = (skinTypeId: number) => {
    setForm((prev) => ({ ...prev, skinTypeId }));
    clearAdvanceTimer();
    advanceTimer.current = setTimeout(() => setStep((s) => (s === 0 ? 1 : s)), AUTO_ADVANCE_MS);
  };

  // A guest who signs in from the results (the sign-in window keeps them on this page)
  // gets the answers saved to the new session straight away.
  const wasAuthenticated = useRef(isAuthenticated);
  useEffect(() => {
    const justSignedIn = isAuthenticated && !wasAuthenticated.current;
    wasAuthenticated.current = isAuthenticated;
    if (!justSignedIn || stage !== 'results' || saved || firstInvalidStep(form) !== null) return;
    submitProfile({
      skinTypeId: form.skinTypeId as number,
      skinConcernIds: form.skinConcernIds,
      allergies: form.allergies.trim(),
      preferredIngredientIds: form.preferredIngredientIds,
      avoidedIngredientIds: form.avoidedIngredientIds,
    })
      .then(() => {
        window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
        setSaved(true);
      })
      .catch(() => {
        // The guest results stay on screen with the "sign in to save" card; nothing is lost.
      });
  }, [isAuthenticated, stage, saved, form, submitProfile]);

  const handleSubmit = async () => {
    const invalid = firstInvalidStep(form);
    if (invalid !== null) {
      goToStep(invalid);
      return;
    }

    // Guests have no account to save to: show their matches straight away.
    if (!isAuthenticated) {
      setSaved(false);
      setStage('results');
      return;
    }

    try {
      await submitProfile({
        skinTypeId: form.skinTypeId as number,
        skinConcernIds: form.skinConcernIds,
        allergies: form.allergies.trim(),
        preferredIngredientIds: form.preferredIngredientIds,
        avoidedIngredientIds: form.avoidedIngredientIds,
      });
      window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      setSaved(true);
      setStage('results');
    } catch {
      // The hook keeps the error and logs it; the bar below shows a message and the button stays live.
    }
  };

  const handleRetake = () => {
    window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
    clearAdvanceTimer();
    resetSubmit();
    setForm(EMPTY_FORM);
    setSaved(false);
    setStep(0);
    setStage('questions');
  };

  const isLastStep = step === TOTAL_STEPS - 1;
  const stepValid = isStepValid(step, form);
  const showIntro = stage === 'questions' && step === 0;

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      <div
        className={`mx-auto px-4 pt-6 pb-8 md:pt-10 ${stage === 'results' ? 'max-w-3xl' : 'max-w-2xl'}`}
      >
        {stage === 'questions' && (
          <header className="mb-6">
            <h1 className="text-2xl font-extrabold leading-tight text-brand-ink md:text-3xl">
              {t('pageTitle')}
            </h1>
            {showIntro && (
              <>
                <p className="mt-2 leading-relaxed text-neutral-700">{t('pageDescription')}</p>
                <p className="mt-1 text-sm text-neutral-600">{t('reassurance')}</p>
              </>
            )}
          </header>
        )}

        {stage === 'questions' && loading && <QuizLoader />}

        {stage === 'questions' && !loading && (error || !options) && <QuizError onRetry={retry} />}

        {options && stage === 'questions' && !loading && (
          <>
            <QuizProgress currentStep={step} totalSteps={TOTAL_STEPS} onJump={goToStep} />

            <div ref={stepRef} key={step}>
              {step === 0 && (
                <SkinTypeStep
                  skinTypes={options.skinTypes}
                  selectedSkinType={form.skinTypeId}
                  onSelect={handleSkinTypeSelect}
                />
              )}
              {step === 1 && (
                <SkinConcernsStep
                  skinConcerns={options.skinConcerns}
                  selectedConcerns={form.skinConcernIds}
                  onChange={(skinConcernIds) => setForm((prev) => ({ ...prev, skinConcernIds }))}
                />
              )}
              {step === 2 && (
                <IngredientsStep
                  ingredients={options.activeIngredients}
                  selectedPreferred={form.preferredIngredientIds}
                  selectedAvoided={form.avoidedIngredientIds}
                  allergies={form.allergies}
                  onTogglePreferred={(id) => setForm((prev) => togglePreferred(prev, id))}
                  onToggleAvoided={(id) => setForm((prev) => toggleAvoided(prev, id))}
                  onAllergiesChange={(allergies) => setForm((prev) => ({ ...prev, allergies }))}
                />
              )}
            </div>

            <QuizNavigation
              showBack={step > 0}
              onBack={() => goToStep(step - 1)}
              onNext={isLastStep ? handleSubmit : () => goToStep(step + 1)}
              nextLabel={
                isLastStep
                  ? isAuthenticated
                    ? t('navigation.saveAndSeeResults')
                    : t('navigation.seeResults')
                  : undefined
              }
              nextDisabled={!stepValid}
              hint={step === 0 ? t('stepHints.skinType') : t('stepHints.concerns')}
              error={submitError ? t('errors.saveError') : null}
              isLoading={submitting}
            />
          </>
        )}

        {options && stage === 'results' && (
          <div ref={stepRef}>
            <QuizResults form={form} options={options} saved={saved} onRetake={handleRetake} />
          </div>
        )}
      </div>
      <FloatingCart brand={BRAND} />
    </main>
  );
}
