'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  activeBranch,
  buildProfileRequest,
  chooseBranch,
  firstInvalidStep,
  formForOffer,
  hasAnswers,
  hasHairBranch,
  isStepValid,
  parseDraft,
  quizSteps,
  selectedConcernIds,
  selectedTypeId,
  serializeDraft,
  stepIndex,
  togglePreferred,
  toggleAvoided,
  withConcernIds,
  withTypeId,
  type QuizBranch,
  type QuizFormData,
  type QuizStep,
} from '../_lib/quizState';
import BranchStep from './BranchStep';
import IngredientsStep from './IngredientsStep';
import QuizError from './QuizError';
import QuizLoader from './QuizLoader';
import QuizNavigation from './QuizNavigation';
import QuizProgress from './QuizProgress';
import QuizResults from './QuizResults';
import SkinConcernsStep from './SkinConcernsStep';
import SkinTypeStep from './SkinTypeStep';

/** After a pick-one answer (branch, skin or hair type), wait a beat so the choice is seen before the next question. */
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
  // A draft names its step by kind; it becomes an index once the questions (and so the steps) are known.
  const [restoredStep, setRestoredStep] = useState<QuizStep | null>(null);
  const [rawForm, setForm] = useState<QuizFormData>(EMPTY_FORM);
  const [stage, setStage] = useState<'questions' | 'results'>('questions');
  const [saved, setSaved] = useState(false);
  const [restored, setRestored] = useState(false);

  const stepRef = useRef<HTMLDivElement>(null);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);

  // Hair is only offered once the backend has hair types and concerns. Until then this is the skin
  // quiz it always was: no branch question, and any hair choice from an old draft reads as skin.
  const offerHair = hasHairBranch(options);
  const steps = useMemo(() => quizSteps(offerHair), [offerHair]);
  const form = useMemo(() => formForOffer(rawForm, offerHair), [rawForm, offerHair]);
  const branch = activeBranch(form);
  const currentStep = steps[step] ?? steps[0];

  /** Changes the answers as the quiz reads them, so a stale hair choice is never written to. */
  const updateForm = useCallback(
    (change: (current: QuizFormData) => QuizFormData) =>
      setForm((prev) => change(formForOffer(prev, offerHair))),
    [offerHair],
  );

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
      setRestoredStep(draft.step);
    }
    setRestored(true);
    return clearAdvanceTimer;
  }, [clearAdvanceTimer]);

  // Put the shopper back on the step they left, once the questions have loaded. The step is
  // looked up by kind, so it is still right if the skin-or-hair step has appeared or gone since.
  // Adjusted while rendering rather than in an effect, so the first step never flashes.
  if (restoredStep !== null && options) {
    setRestoredStep(null);
    setStep(stepIndex(steps, restoredStep));
  }

  // Keep the draft up to date so a refresh or a detour to sign-in loses nothing. The chosen
  // branch travels with it.
  useEffect(() => {
    if (!restored || restoredStep !== null || (stage === 'results' && saved)) return;
    if (hasAnswers(rawForm)) {
      window.sessionStorage.setItem(
        DRAFT_STORAGE_KEY,
        serializeDraft({ step: steps[step] ?? steps[0], form: rawForm }),
      );
    }
  }, [restored, restoredStep, rawForm, step, steps, stage, saved]);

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
      setStep(Math.min(Math.max(next, 0), steps.length - 1));
    },
    [clearAdvanceTimer, resetSubmit, steps.length],
  );

  /** Moves on from a pick-one step after a beat, unless the shopper has already moved. */
  const advanceFrom = (from: number) => {
    clearAdvanceTimer();
    advanceTimer.current = setTimeout(
      () => setStep((s) => (s === from ? Math.min(from + 1, steps.length - 1) : s)),
      AUTO_ADVANCE_MS,
    );
  };

  const handleBranchSelect = (next: QuizBranch) => {
    updateForm((prev) => chooseBranch(prev, next));
    resetSubmit();
    advanceFrom(step);
  };

  const handleTypeSelect = (typeId: number) => {
    updateForm((prev) => withTypeId(prev, typeId));
    advanceFrom(step);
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
    const invalid = firstInvalidStep(steps, form);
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
      // The skin quiz saves the skin half of the profile, the hair quiz the hair half.
      await submitProfile(buildProfileRequest(form));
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
    setRestoredStep(null);
    setSaved(false);
    setStep(0);
    setStage('questions');
  };

  const isLastStep = step === steps.length - 1;
  const stepValid = isStepValid(steps, step, form);
  const showIntro = stage === 'questions' && step === 0;

  // Before the branch is chosen the page speaks of both; after, of the one that was picked.
  const pageTitle = !offerHair || form.branch === 'skin'
    ? t('pageTitle')
    : form.branch === 'hair'
      ? t('pageTitleHair')
      : t('pageTitleAny');
  const stepHint =
    currentStep === 'branch'
      ? t('stepHints.branch')
      : currentStep === 'type'
        ? branch === 'hair'
          ? t('stepHints.hairType')
          : t('stepHints.skinType')
        : t('stepHints.concerns');

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      <div
        className={`mx-auto px-4 pt-6 pb-8 md:pt-10 ${stage === 'results' ? 'max-w-3xl' : 'max-w-2xl'}`}
      >
        {stage === 'questions' && (
          <header className="mb-6">
            <h1 className="text-2xl font-extrabold leading-tight text-brand-ink md:text-3xl">
              {pageTitle}
            </h1>
            {showIntro && (
              <>
                <p className="mt-2 leading-relaxed text-neutral-700">
                  {offerHair ? t('pageDescriptionAny') : t('pageDescription')}
                </p>
                <p className="mt-1 text-sm text-neutral-600">{t('reassurance')}</p>
              </>
            )}
          </header>
        )}

        {stage === 'questions' && loading && <QuizLoader />}

        {stage === 'questions' && !loading && (error || !options) && <QuizError onRetry={retry} />}

        {options && stage === 'questions' && !loading && (
          <>
            <QuizProgress steps={steps} currentStep={step} branch={branch} onJump={goToStep} />

            <div ref={stepRef} key={`${step}-${currentStep}`}>
              {currentStep === 'branch' && (
                <BranchStep selected={form.branch} onSelect={handleBranchSelect} />
              )}
              {currentStep === 'type' && (
                <SkinTypeStep
                  key={branch}
                  branch={branch}
                  skinTypes={branch === 'hair' ? options.hairTypes : options.skinTypes}
                  selectedSkinType={selectedTypeId(form)}
                  onSelect={handleTypeSelect}
                />
              )}
              {currentStep === 'concerns' && (
                <SkinConcernsStep
                  key={branch}
                  branch={branch}
                  skinConcerns={branch === 'hair' ? options.hairConcerns : options.skinConcerns}
                  selectedConcerns={selectedConcernIds(form)}
                  onChange={(ids) => updateForm((prev) => withConcernIds(prev, ids))}
                />
              )}
              {currentStep === 'ingredients' && (
                <IngredientsStep
                  branch={branch}
                  ingredients={options.activeIngredients}
                  selectedPreferred={form.preferredIngredientIds}
                  selectedAvoided={form.avoidedIngredientIds}
                  allergies={form.allergies}
                  onTogglePreferred={(id) => updateForm((prev) => togglePreferred(prev, id))}
                  onToggleAvoided={(id) => updateForm((prev) => toggleAvoided(prev, id))}
                  onAllergiesChange={(allergies) => updateForm((prev) => ({ ...prev, allergies }))}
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
              hint={stepHint}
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
