import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const {
  ALLERGIES_MAX,
  EMPTY_FORM,
  QUESTION_STEPS,
  activeBranch,
  buildMatchFilters,
  buildProfileRequest,
  buildResultsQuery,
  chooseBranch,
  filterByName,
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
  toggleAvoided,
  toggleId,
  togglePreferred,
  withConcernIds,
  withTypeId,
} = await loadTs('../app/[locale]/quize/_lib/quizState.ts', import.meta.url);

const form = (overrides = {}) => ({ ...EMPTY_FORM, ...overrides });
const SKIN_ONLY = quizSteps(false);
const WITH_HAIR = quizSteps(true);

test('the branch question comes first only when hair is on offer', () => {
  assert.deepEqual(SKIN_ONLY, ['type', 'concerns', 'ingredients']);
  assert.deepEqual(WITH_HAIR, ['branch', 'type', 'concerns', 'ingredients']);
  assert.deepEqual([...QUESTION_STEPS], SKIN_ONLY);
  const mine = quizSteps(false);
  mine.push('x');
  assert.equal(quizSteps(false).length, 3, 'callers get their own copy');
});

test('hair is offered only when the backend sends hair types and hair concerns', () => {
  assert.equal(hasHairBranch({ hairTypes: [{ id: 1 }], hairConcerns: [{ id: 2 }] }), true);
  assert.equal(hasHairBranch({ hairTypes: [], hairConcerns: [{ id: 2 }] }), false, 'not migrated yet');
  assert.equal(hasHairBranch({ hairTypes: [{ id: 1 }], hairConcerns: [] }), false, 'no concern to pick');
  assert.equal(hasHairBranch({ skinTypes: [{ id: 1 }] }), false, 'API from before the split');
  assert.equal(hasHairBranch(null), false);
});

test('skin path: a step is only valid once its required answer is given', () => {
  assert.equal(isStepValid(SKIN_ONLY, 0, form()), false);
  assert.equal(isStepValid(SKIN_ONLY, 0, form({ skinTypeId: 2 })), true);
  assert.equal(isStepValid(SKIN_ONLY, 1, form({ skinTypeId: 2 })), false);
  assert.equal(isStepValid(SKIN_ONLY, 1, form({ skinConcernIds: [4] })), true);
  assert.equal(isStepValid(SKIN_ONLY, 2, form()), true, 'ingredients are optional');
  assert.equal(isStepValid(SKIN_ONLY, 3, form({ skinTypeId: 1, skinConcernIds: [1] })), false, 'there is no step 4');
});

test('hair path: the branch, hair type and hair concerns are required; skin answers do not count', () => {
  assert.equal(isStepValid(WITH_HAIR, 0, form()), false, 'branch not chosen');
  assert.equal(isStepValid(WITH_HAIR, 0, form({ branch: 'hair' })), true);
  const hair = form({ branch: 'hair', skinTypeId: 3, skinConcernIds: [5] });
  assert.equal(isStepValid(WITH_HAIR, 1, hair), false, 'a skin type is not a hair type');
  assert.equal(isStepValid(WITH_HAIR, 2, hair), false, 'skin concerns are not hair concerns');
  assert.equal(isStepValid(WITH_HAIR, 1, { ...hair, hairTypeId: 9 }), true);
  assert.equal(isStepValid(WITH_HAIR, 2, { ...hair, hairConcernIds: [11] }), true);
  assert.equal(isStepValid(WITH_HAIR, 3, hair), true, 'ingredients are optional');
});

test('firstInvalidStep points at the first missing answer, so a skipped step cannot reach submit', () => {
  assert.equal(firstInvalidStep(SKIN_ONLY, form()), 0);
  assert.equal(firstInvalidStep(SKIN_ONLY, form({ skinTypeId: 1 })), 1);
  assert.equal(firstInvalidStep(SKIN_ONLY, form({ skinTypeId: 1, skinConcernIds: [3] })), null);

  assert.equal(firstInvalidStep(WITH_HAIR, form({ skinTypeId: 1, skinConcernIds: [3] })), 0, 'branch first');
  assert.equal(firstInvalidStep(WITH_HAIR, form({ branch: 'skin', skinTypeId: 1, skinConcernIds: [3] })), null);
  assert.equal(firstInvalidStep(WITH_HAIR, form({ branch: 'hair', skinTypeId: 1, skinConcernIds: [3] })), 1);
  assert.equal(firstInvalidStep(WITH_HAIR, form({ branch: 'hair', hairTypeId: 1 })), 2);
  assert.equal(firstInvalidStep(WITH_HAIR, form({ branch: 'hair', hairTypeId: 1, hairConcernIds: [2] })), null);
});

test('type and concern answers go to the active branch, and switching branch keeps the other answers', () => {
  const skin = withConcernIds(withTypeId(form({ branch: 'skin' }), 2), [4, 7]);
  assert.equal(skin.skinTypeId, 2);
  assert.deepEqual(skin.skinConcernIds, [4, 7]);
  assert.equal(skin.hairTypeId, null);

  const hair = withConcernIds(withTypeId(chooseBranch(skin, 'hair'), 9), [11]);
  assert.equal(hair.hairTypeId, 9);
  assert.deepEqual(hair.hairConcernIds, [11]);
  assert.equal(hair.skinTypeId, 2, 'skin answers survive');
  assert.equal(selectedTypeId(hair), 9);
  assert.deepEqual(selectedConcernIds(hair), [11]);

  const back = chooseBranch(hair, 'skin');
  assert.equal(selectedTypeId(back), 2);
  assert.deepEqual(selectedConcernIds(back), [4, 7]);
});

test('no branch means skin, and without hair on offer a hair draft is read as skin', () => {
  assert.equal(activeBranch(form()), 'skin');
  assert.equal(selectedTypeId(form({ skinTypeId: 3 })), 3);
  const stale = form({ branch: 'hair', hairTypeId: 9, skinTypeId: 2 });
  assert.equal(formForOffer(stale, false).branch, 'skin');
  assert.equal(selectedTypeId(formForOffer(stale, false)), 2);
  assert.equal(formForOffer(stale, true), stale, 'unchanged when hair is offered');
  assert.equal(formForOffer(form(), true).branch, null, 'the branch question stays open');
});

test('stepIndex finds a step by kind and falls back to the first step', () => {
  assert.equal(stepIndex(WITH_HAIR, 'concerns'), 2);
  assert.equal(stepIndex(SKIN_ONLY, 'concerns'), 1);
  assert.equal(stepIndex(SKIN_ONLY, 'branch'), 0);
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

test('the skin results link carries productType=skin, the skin answers, and Recommended only once saved', () => {
  const answers = form({ branch: 'skin', skinTypeId: 2, skinConcernIds: [4, 7], hairTypeId: 9 });
  assert.equal(buildResultsQuery(answers, false), 'productType=skin&skinTypeIds=2&skinConcernIds=4%2C7');
  assert.equal(
    buildResultsQuery(answers, true),
    'productType=skin&skinTypeIds=2&skinConcernIds=4%2C7&recommended=true',
  );
  assert.equal(buildResultsQuery(form(), false), 'productType=skin');
});

test('the hair results link carries productType=hair and the hair ids in the shared skin params', () => {
  const answers = form({ branch: 'hair', skinTypeId: 2, skinConcernIds: [4], hairTypeId: 9, hairConcernIds: [11, 12] });
  assert.equal(buildResultsQuery(answers, false), 'productType=hair&skinTypeIds=9&skinConcernIds=11%2C12');
  assert.equal(
    buildResultsQuery(answers, true),
    'productType=hair&skinTypeIds=9&skinConcernIds=11%2C12&recommended=true',
  );
  assert.deepEqual(buildMatchFilters(answers), { productType: 'hair', skinTypeIds: [9], skinConcernIds: [11, 12] });
});

test('saving sends only the active branch: skin fields for skin, hair fields for hair', () => {
  const shared = { allergies: '  nuts ', preferredIngredientIds: [1], avoidedIngredientIds: [2] };
  const answers = form({ skinTypeId: 2, skinConcernIds: [4], hairTypeId: 9, hairConcernIds: [11], ...shared });

  assert.deepEqual(buildProfileRequest({ ...answers, branch: 'skin' }), {
    skinTypeId: 2,
    skinConcernIds: [4],
    allergies: 'nuts',
    preferredIngredientIds: [1],
    avoidedIngredientIds: [2],
  });

  const hair = buildProfileRequest({ ...answers, branch: 'hair' });
  assert.deepEqual(hair, {
    hairTypeId: 9,
    hairConcernIds: [11],
    allergies: 'nuts',
    preferredIngredientIds: [1],
    avoidedIngredientIds: [2],
  });
  assert.ok(!('skinTypeId' in hair) && !('skinConcernIds' in hair), 'a hair save must not touch the skin half');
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

test('a saved draft round-trips, the branch and the step included', () => {
  const draft = {
    step: 'concerns',
    form: form({ branch: 'hair', hairTypeId: 3, hairConcernIds: [1, 5], allergies: 'nuts', preferredIngredientIds: [9] }),
  };
  assert.deepEqual(parseDraft(serializeDraft(draft)), draft);

  const unanswered = { step: 'branch', form: form() };
  assert.deepEqual(parseDraft(serializeDraft(unanswered)), unanswered, 'a null branch stays null');
});

test('a draft from before the hair branch is read as a skin quiz on the same question', () => {
  const old = parseDraft(
    JSON.stringify({
      step: 1,
      form: { skinTypeId: 3, skinConcernIds: [2], allergies: '', preferredIngredientIds: [], avoidedIngredientIds: [] },
    }),
  );
  assert.equal(old.form.branch, 'skin');
  assert.equal(old.step, 'concerns');
  assert.equal(old.form.hairTypeId, null);
  assert.deepEqual(old.form.hairConcernIds, []);
  assert.equal(parseDraft(JSON.stringify({ step: 2, form: {} })).step, 'ingredients');
});

test('parseDraft survives junk: bad JSON, wrong types, out-of-range steps, over-long text', () => {
  assert.equal(parseDraft(null), null);
  assert.equal(parseDraft('not json'), null);
  assert.equal(parseDraft('null'), null);

  const messy = parseDraft(
    JSON.stringify({
      step: 99,
      form: {
        branch: 'body',
        skinTypeId: 'x',
        skinConcernIds: [1, 'a', -2, 3.5, 4],
        hairTypeId: -1,
        hairConcernIds: 'no',
        allergies: 'a'.repeat(ALLERGIES_MAX + 50),
        preferredIngredientIds: 'no',
      },
    }),
  );
  assert.equal(messy.step, 'ingredients');
  assert.equal(messy.form.branch, null, 'an unknown branch is asked again');
  assert.equal(messy.form.skinTypeId, null);
  assert.deepEqual(messy.form.skinConcernIds, [1, 4]);
  assert.equal(messy.form.hairTypeId, null);
  assert.deepEqual(messy.form.hairConcernIds, []);
  assert.equal(messy.form.allergies.length, ALLERGIES_MAX);
  assert.deepEqual(messy.form.preferredIngredientIds, []);
  assert.equal(parseDraft(JSON.stringify({ step: 'nope', form: {} })).step, 'type');
});

test('hasAnswers is false for an untouched quiz and true once anything is filled in', () => {
  assert.equal(hasAnswers(form()), false);
  assert.equal(hasAnswers(form({ allergies: '   ' })), false);
  assert.equal(hasAnswers(form({ allergies: 'nuts' })), true);
  assert.equal(hasAnswers(form({ avoidedIngredientIds: [1] })), true);
  assert.equal(hasAnswers(form({ branch: 'hair' })), true, 'the branch choice is worth restoring');
  assert.equal(hasAnswers(form({ hairConcernIds: [2] })), true);
});

test('without hair on offer, the results leave productType out (the backend may not know it yet)', () => {
  const answers = form({ skinTypeId: 2, skinConcernIds: [4, 7] });
  assert.equal(buildResultsQuery(answers, false, false), 'skinTypeIds=2&skinConcernIds=4%2C7');
  assert.equal(buildResultsQuery(answers, true, false), 'skinTypeIds=2&skinConcernIds=4%2C7&recommended=true');
  assert.deepEqual(buildMatchFilters(answers, false), { skinTypeIds: [2], skinConcernIds: [4, 7] });
  assert.equal(buildMatchFilters(answers).productType, 'skin');
});
