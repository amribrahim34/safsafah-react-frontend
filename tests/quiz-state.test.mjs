import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const {
  ALLERGIES_MAX,
  EMPTY_FORM,
  TOTAL_STEPS,
  buildResultsQuery,
  filterByName,
  firstInvalidStep,
  hasAnswers,
  isStepValid,
  parseDraft,
  serializeDraft,
  toggleAvoided,
  toggleId,
  togglePreferred,
} = await loadTs('../app/[locale]/quize/_lib/quizState.ts', import.meta.url);

const form = (overrides = {}) => ({ ...EMPTY_FORM, ...overrides });

test('a step is only valid once its required answer is given', () => {
  assert.equal(isStepValid(0, form()), false);
  assert.equal(isStepValid(0, form({ skinTypeId: 2 })), true);
  assert.equal(isStepValid(1, form({ skinTypeId: 2 })), false);
  assert.equal(isStepValid(1, form({ skinConcernIds: [4] })), true);
  assert.equal(isStepValid(2, form()), true, 'ingredients are optional');
  assert.equal(isStepValid(3, form({ skinTypeId: 1, skinConcernIds: [1] })), false, 'there is no step 4');
});

test('firstInvalidStep points at the first missing answer, so a skipped step cannot reach submit', () => {
  assert.equal(firstInvalidStep(form()), 0);
  assert.equal(firstInvalidStep(form({ skinTypeId: 1 })), 1);
  assert.equal(firstInvalidStep(form({ skinTypeId: 1, skinConcernIds: [3] })), null);
  assert.equal(TOTAL_STEPS, 3);
});

test('toggleId adds a missing id and removes a present one without mutating', () => {
  const ids = [1, 2];
  assert.deepEqual(toggleId(ids, 3), [1, 2, 3]);
  assert.deepEqual(toggleId(ids, 1), [2]);
  assert.deepEqual(ids, [1, 2]);
});

test('an ingredient cannot be both preferred and avoided', () => {
  const start = form({ preferredIngredientIds: [1, 2], avoidedIngredientIds: [3] });
  const avoid2 = toggleAvoided(start, 2);
  assert.deepEqual(avoid2.avoidedIngredientIds, [3, 2]);
  assert.deepEqual(avoid2.preferredIngredientIds, [1]);

  const prefer3 = togglePreferred(start, 3);
  assert.deepEqual(prefer3.preferredIngredientIds, [1, 2, 3]);
  assert.deepEqual(prefer3.avoidedIngredientIds, []);
});

test('the results link carries the skin type and concerns, and only asks for Recommended once saved', () => {
  const answers = form({ skinTypeId: 2, skinConcernIds: [4, 7] });
  assert.equal(buildResultsQuery(answers, false), 'skinTypeIds=2&skinConcernIds=4%2C7');
  assert.equal(buildResultsQuery(answers, true), 'skinTypeIds=2&skinConcernIds=4%2C7&recommended=true');
  assert.equal(buildResultsQuery(form(), false), '');
});

test('filterByName matches either language and ignores case and padding', () => {
  const items = [
    { id: 1, nameEn: 'Niacinamide', nameAr: 'نياسيناميد' },
    { id: 2, nameEn: 'Retinol', nameAr: 'ريتينول' },
  ];
  assert.deepEqual(filterByName(items, '  NIAC ').map((i) => i.id), [1]);
  assert.deepEqual(filterByName(items, 'ريتين').map((i) => i.id), [2]);
  assert.equal(filterByName(items, '').length, 2);
  assert.equal(filterByName(items, 'zzz').length, 0);
});

test('a saved draft round-trips', () => {
  const draft = { step: 2, form: form({ skinTypeId: 3, skinConcernIds: [1, 5], allergies: 'nuts', preferredIngredientIds: [9] }) };
  assert.deepEqual(parseDraft(serializeDraft(draft)), draft);
});

test('parseDraft survives junk: bad JSON, wrong types, out-of-range steps, over-long text', () => {
  assert.equal(parseDraft(null), null);
  assert.equal(parseDraft('not json'), null);

  const messy = parseDraft(
    JSON.stringify({
      step: 99,
      form: { skinTypeId: 'x', skinConcernIds: [1, 'a', -2, 3.5, 4], allergies: 'a'.repeat(ALLERGIES_MAX + 50), preferredIngredientIds: 'no' },
    }),
  );
  assert.equal(messy.step, TOTAL_STEPS - 1);
  assert.equal(messy.form.skinTypeId, null);
  assert.deepEqual(messy.form.skinConcernIds, [1, 4]);
  assert.equal(messy.form.allergies.length, ALLERGIES_MAX);
  assert.deepEqual(messy.form.preferredIngredientIds, []);
});

test('hasAnswers is false for an untouched quiz and true once anything is filled in', () => {
  assert.equal(hasAnswers(form()), false);
  assert.equal(hasAnswers(form({ allergies: '   ' })), false);
  assert.equal(hasAnswers(form({ allergies: 'nuts' })), true);
  assert.equal(hasAnswers(form({ avoidedIngredientIds: [1] })), true);
});
