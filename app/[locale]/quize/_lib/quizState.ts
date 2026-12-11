/**
 * Pure quiz logic: what counts as an answered step, how answers turn into a catalog link, and
 * how a half-finished quiz is kept between visits. No React and no imports, so it can be
 * tested on its own (see tests/quiz-state.test.mjs).
 */

export const TOTAL_STEPS = 3;
export const ALLERGIES_MAX = 200;
export const DRAFT_STORAGE_KEY = 'safsafah:quiz-draft';

export interface QuizFormData {
  skinTypeId: number | null;
  skinConcernIds: number[];
  allergies: string;
  preferredIngredientIds: number[];
  avoidedIngredientIds: number[];
}

export const EMPTY_FORM: QuizFormData = {
  skinTypeId: null,
  skinConcernIds: [],
  allergies: '',
  preferredIngredientIds: [],
  avoidedIngredientIds: [],
};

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

/** Steps 0 (skin type) and 1 (concerns) need an answer. Step 2 is optional. */
export function isStepValid(step: number, form: QuizFormData): boolean {
  if (step === 0) return form.skinTypeId !== null;
  if (step === 1) return form.skinConcernIds.length > 0;
  return step === 2;
}

/** The first step still missing a required answer, or null when the quiz can be submitted. */
export function firstInvalidStep(form: QuizFormData): number | null {
  for (let step = 0; step < TOTAL_STEPS; step += 1) {
    if (!isStepValid(step, form)) return step;
  }
  return null;
}

/**
 * The catalog link for these answers. `recommended` asks the backend to rank by the saved
 * beauty profile (which also knows about ingredients and allergies), so it is only sensible
 * once the profile has actually been saved.
 */
export function buildResultsQuery(form: QuizFormData, recommended: boolean): string {
  const params = new URLSearchParams();
  if (form.skinTypeId !== null) params.set('skinTypeIds', String(form.skinTypeId));
  if (form.skinConcernIds.length > 0) params.set('skinConcernIds', form.skinConcernIds.join(','));
  if (recommended) params.set('recommended', 'true');
  return params.toString();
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
  step: number;
  form: QuizFormData;
}

const numberList = (value: unknown): number[] =>
  Array.isArray(value) ? value.filter((n): n is number => Number.isInteger(n) && n > 0) : [];

/** Reads a saved draft defensively: anything malformed is treated as "no draft". */
export function parseDraft(raw: string | null | undefined): QuizDraft | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    const form = (data.form ?? {}) as Record<string, unknown>;
    const step = Number.isInteger(data.step) ? (data.step as number) : 0;
    const skinTypeId =
      Number.isInteger(form.skinTypeId) && (form.skinTypeId as number) > 0
        ? (form.skinTypeId as number)
        : null;
    return {
      step: Math.min(Math.max(step, 0), TOTAL_STEPS - 1),
      form: {
        skinTypeId,
        skinConcernIds: numberList(form.skinConcernIds),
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

/** True when the draft holds any answer worth restoring. */
export function hasAnswers(form: QuizFormData): boolean {
  return (
    form.skinTypeId !== null ||
    form.skinConcernIds.length > 0 ||
    form.preferredIngredientIds.length > 0 ||
    form.avoidedIngredientIds.length > 0 ||
    form.allergies.trim() !== ''
  );
}
