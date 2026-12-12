/**
 * Pure quiz logic: which steps the quiz has, what counts as an answered step, how answers turn
 * into a catalog link and a saved profile, and how a half-finished quiz is kept between visits.
 * No React and no imports, so it can be tested on its own (see tests/quiz-state.test.mjs).
 *
 * The quiz has two branches. The skin branch asks skin type, skin concerns and ingredients; the
 * hair branch asks hair type, hair concerns and ingredients. When the backend offers hair answers,
 * a first step asks which one the shopper wants. When it does not (before the hair split has
 * run), that step is left out and the quiz is the skin quiz it always was.
 */

export const ALLERGIES_MAX = 200;
export const DRAFT_STORAGE_KEY = 'safsafah:quiz-draft';

export type QuizBranch = 'skin' | 'hair';

/** The kinds of step. "type" and "concerns" ask about skin or hair, depending on the branch. */
export type QuizStep = 'branch' | 'type' | 'concerns' | 'ingredients';

/** The questions both branches ask, in order. */
export const QUESTION_STEPS: readonly QuizStep[] = ['type', 'concerns', 'ingredients'];

/** The steps of the quiz: the branch question first, but only when hair is on offer. */
export function quizSteps(offerHair: boolean): QuizStep[] {
  return offerHair ? ['branch', ...QUESTION_STEPS] : [...QUESTION_STEPS];
}

/**
 * Hair is offered only when the backend sends both hair types and hair concerns: the hair branch
 * cannot be finished without a concern to pick. Tolerates options from an API that predates the
 * split (no hair lists at all).
 */
export function hasHairBranch(
  options: { hairTypes?: unknown[] | null; hairConcerns?: unknown[] | null } | null | undefined,
): boolean {
  return (
    Array.isArray(options?.hairTypes) &&
    options.hairTypes.length > 0 &&
    Array.isArray(options?.hairConcerns) &&
    options.hairConcerns.length > 0
  );
}

export interface QuizFormData {
  /** Null until the shopper picks one on the first step. */
  branch: QuizBranch | null;
  skinTypeId: number | null;
  skinConcernIds: number[];
  hairTypeId: number | null;
  hairConcernIds: number[];
  allergies: string;
  preferredIngredientIds: number[];
  avoidedIngredientIds: number[];
}

export const EMPTY_FORM: QuizFormData = {
  branch: null,
  skinTypeId: null,
  skinConcernIds: [],
  hairTypeId: null,
  hairConcernIds: [],
  allergies: '',
  preferredIngredientIds: [],
  avoidedIngredientIds: [],
};

/** The branch the answers belong to. Anything not explicitly hair is the skin quiz. */
export function activeBranch(form: QuizFormData): QuizBranch {
  return form.branch === 'hair' ? 'hair' : 'skin';
}

/**
 * The form as the quiz should read it, given what the backend offers. Without hair on offer,
 * the quiz is always the skin quiz, even when a draft from an earlier visit chose hair.
 */
export function formForOffer(form: QuizFormData, offerHair: boolean): QuizFormData {
  return !offerHair && form.branch !== 'skin' ? { ...form, branch: 'skin' } : form;
}

/** Picks a branch. Answers given in the other branch are kept, in case the shopper comes back. */
export function chooseBranch(form: QuizFormData, branch: QuizBranch): QuizFormData {
  return { ...form, branch };
}

/** The type picked in the active branch: the skin type or the hair type. */
export function selectedTypeId(form: QuizFormData): number | null {
  return activeBranch(form) === 'hair' ? form.hairTypeId : form.skinTypeId;
}

/** The concerns picked in the active branch. */
export function selectedConcernIds(form: QuizFormData): number[] {
  return activeBranch(form) === 'hair' ? form.hairConcernIds : form.skinConcernIds;
}

/** Sets the type of the active branch. */
export function withTypeId(form: QuizFormData, id: number): QuizFormData {
  return activeBranch(form) === 'hair' ? { ...form, hairTypeId: id } : { ...form, skinTypeId: id };
}

/** Sets the concerns of the active branch. */
export function withConcernIds(form: QuizFormData, ids: number[]): QuizFormData {
  return activeBranch(form) === 'hair'
    ? { ...form, hairConcernIds: ids }
    : { ...form, skinConcernIds: ids };
}

/** Adds the id when it is missing, removes it when it is there. */
export function toggleId(ids: number[], id: number): number[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}

/** An ingredient is either wanted or avoided, never both: choosing one side clears the other. */
export function togglePreferred(form: QuizFormData, id: number): QuizFormData {
  return {
    ...form,
    preferredIngredientIds: toggleId(form.preferredIngredientIds, id),
    avoidedIngredientIds: form.avoidedIngredientIds.filter((x) => x !== id),
  };
}

export function toggleAvoided(form: QuizFormData, id: number): QuizFormData {
  return {
    ...form,
    avoidedIngredientIds: toggleId(form.avoidedIngredientIds, id),
    preferredIngredientIds: form.preferredIngredientIds.filter((x) => x !== id),
  };
}

/** The branch, type and concerns steps need an answer. The ingredients step is optional. */
export function isStepValid(steps: readonly QuizStep[], index: number, form: QuizFormData): boolean {
  switch (steps[index]) {
    case 'branch':
      return form.branch !== null;
    case 'type':
      return selectedTypeId(form) !== null;
    case 'concerns':
      return selectedConcernIds(form).length > 0;
    case 'ingredients':
      return true;
    default:
      return false;
  }
}

/** The first step still missing a required answer, or null when the quiz can be submitted. */
export function firstInvalidStep(steps: readonly QuizStep[], form: QuizFormData): number | null {
  for (let index = 0; index < steps.length; index += 1) {
    if (!isStepValid(steps, index, form)) return index;
  }
  return null;
}

/** Where a step of this kind sits in `steps`. Falls back to the first step when it is not there. */
export function stepIndex(steps: readonly QuizStep[], step: QuizStep): number {
  return Math.max(steps.indexOf(step), 0);
}

/**
 * The product filters for these answers. Hair types and concerns share their tables with the
 * skin ones, so their ids travel in the same skinTypeIds / skinConcernIds params; productType
 * keeps hair answers on hair products and skin answers on skin products.
 *
 * `withProductType` is false while the backend offers no hair answers: its product list may not
 * know productType yet (everything is skin then anyway), so the filter is left out.
 */
export function buildMatchFilters(
  form: QuizFormData,
  withProductType = true,
): {
  productType?: QuizBranch;
  skinTypeIds: number[];
  skinConcernIds: number[];
} {
  const typeId = selectedTypeId(form);
  return {
    ...(withProductType ? { productType: activeBranch(form) } : {}),
    skinTypeIds: typeId !== null ? [typeId] : [],
    skinConcernIds: selectedConcernIds(form),
  };
}

/**
 * The catalog link for these answers. `recommended` asks the backend to rank by the saved
 * beauty profile (which also knows about ingredients and allergies), so it is only sensible
 * once the profile has actually been saved. `withProductType` as for buildMatchFilters.
 */
export function buildResultsQuery(
  form: QuizFormData,
  recommended: boolean,
  withProductType = true,
): string {
  const { productType, skinTypeIds, skinConcernIds } = buildMatchFilters(form, withProductType);
  const params = new URLSearchParams();
  if (productType) params.set('productType', productType);
  if (skinTypeIds.length > 0) params.set('skinTypeIds', skinTypeIds.join(','));
  if (skinConcernIds.length > 0) params.set('skinConcernIds', skinConcernIds.join(','));
  if (recommended) params.set('recommended', 'true');
  return params.toString();
}

/** The body saved to the shopper's beauty profile. Same shape as CreateBeautyProfileRequest. */
export interface QuizProfileRequest {
  skinTypeId?: number;
  skinConcernIds?: number[];
  hairTypeId?: number;
  hairConcernIds?: number[];
  allergies: string;
  preferredIngredientIds: number[];
  avoidedIngredientIds: number[];
}

/**
 * What saving the quiz sends. Only the active branch's half goes out: the backend replaces just
 * the groups it is sent, so a hair quiz keeps the saved skin answers and the other way round.
 * Call it once firstInvalidStep says the quiz is complete.
 */
export function buildProfileRequest(form: QuizFormData): QuizProfileRequest {
  const shared = {
    allergies: form.allergies.trim(),
    preferredIngredientIds: form.preferredIngredientIds,
    avoidedIngredientIds: form.avoidedIngredientIds,
  };
  if (activeBranch(form) === 'hair') {
    return { hairTypeId: form.hairTypeId as number, hairConcernIds: form.hairConcernIds, ...shared };
  }
  return { skinTypeId: form.skinTypeId as number, skinConcernIds: form.skinConcernIds, ...shared };
}

/** Case-insensitive match on either language, so Arabic shoppers can type English INCI names. */
export function filterByName<T extends { nameAr: string; nameEn: string }>(
  items: T[],
  query: string,
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter(
    (item) => item.nameEn.toLowerCase().includes(q) || item.nameAr.toLowerCase().includes(q),
  );
}

export interface QuizDraft {
  /** The step the shopper was on, by kind, so it survives the branch step coming or going. */
  step: QuizStep;
  form: QuizFormData;
}

const STEP_KINDS: readonly QuizStep[] = ['branch', ...QUESTION_STEPS];

const numberList = (value: unknown): number[] =>
  Array.isArray(value) ? value.filter((n): n is number => Number.isInteger(n) && n > 0) : [];

const positiveId = (value: unknown): number | null =>
  Number.isInteger(value) && (value as number) > 0 ? (value as number) : null;

/** A draft's step: a step kind, or (drafts from before the hair branch) an index into the skin quiz. */
function parseStep(value: unknown): QuizStep {
  if (typeof value === 'string' && (STEP_KINDS as readonly string[]).includes(value)) {
    return value as QuizStep;
  }
  if (Number.isInteger(value)) {
    const index = Math.min(Math.max(value as number, 0), QUESTION_STEPS.length - 1);
    return QUESTION_STEPS[index];
  }
  return QUESTION_STEPS[0];
}

/**
 * Drafts saved before the hair branch existed have no branch at all: they are skin quizzes.
 * A newer draft says null when the branch question had not been answered yet.
 */
function parseBranch(form: Record<string, unknown>): QuizBranch | null {
  if (!('branch' in form)) return 'skin';
  return form.branch === 'skin' || form.branch === 'hair' ? form.branch : null;
}

/** Reads a saved draft defensively: anything malformed is treated as "no draft". */
export function parseDraft(raw: string | null | undefined): QuizDraft | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as unknown;
    if (!data || typeof data !== 'object') return null;
    const record = data as Record<string, unknown>;
    const form = (
      record.form && typeof record.form === 'object' ? record.form : {}
    ) as Record<string, unknown>;
    return {
      step: parseStep(record.step),
      form: {
        branch: parseBranch(form),
        skinTypeId: positiveId(form.skinTypeId),
        skinConcernIds: numberList(form.skinConcernIds),
        hairTypeId: positiveId(form.hairTypeId),
        hairConcernIds: numberList(form.hairConcernIds),
        allergies: typeof form.allergies === 'string' ? form.allergies.slice(0, ALLERGIES_MAX) : '',
        preferredIngredientIds: numberList(form.preferredIngredientIds),
        avoidedIngredientIds: numberList(form.avoidedIngredientIds),
      },
    };
  } catch {
    return null;
  }
}

export function serializeDraft(draft: QuizDraft): string {
  return JSON.stringify(draft);
}

/** True when the draft holds any answer worth restoring, the branch choice included. */
export function hasAnswers(form: QuizFormData): boolean {
  return (
    form.branch !== null ||
    form.skinTypeId !== null ||
    form.skinConcernIds.length > 0 ||
    form.hairTypeId !== null ||
    form.hairConcernIds.length > 0 ||
    form.preferredIngredientIds.length > 0 ||
    form.avoidedIngredientIds.length > 0 ||
    form.allergies.trim() !== ''
  );
}
