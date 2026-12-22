import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { getProductFaqs } = await loadTs('../lib/product-faqs.ts', import.meta.url);

const faq = (question, answer) => ({ question, answer });

test('each language gets only its own questions', () => {
  const product = { faqsAr: [faq('س', 'ج')], faqsEn: [faq('Q', 'A')] };

  assert.deepEqual(getProductFaqs(product, 'ar'), [faq('س', 'ج')]);
  assert.deepEqual(getProductFaqs(product, 'en'), [faq('Q', 'A')]);
});

test('a product without questions, or from an API that predates them, gives an empty list', () => {
  assert.deepEqual(getProductFaqs({}, 'ar'), []);
  assert.deepEqual(getProductFaqs({ faqsAr: null, faqsEn: [] }, 'ar'), []);
  assert.deepEqual(getProductFaqs({ faqsAr: [faq('س', 'ج')] }, 'en'), []);
});

test('blank or half-filled entries are left out and text is trimmed', () => {
  const product = { faqsEn: [faq(' Q ', ' A\nB '), faq('Q', '  '), faq('', 'A'), faq(null, 'A')] };

  assert.deepEqual(getProductFaqs(product, 'en'), [faq('Q', 'A\nB')]);
});
