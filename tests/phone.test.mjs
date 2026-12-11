import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { normalizeEgyptianMobile, isValidEgyptianMobile, toAsciiDigits } = await loadTs(
  '../lib/phone.ts',
  import.meta.url,
);

test('Arabic-Indic and Eastern Arabic-Indic digits become ASCII', () => {
  assert.equal(toAsciiDigits('٠١٠١٢٣٤٥٦٧٨'), '0101234567' + '8');
  assert.equal(toAsciiDigits('۰۱۰۱۲۳۴۵۶۷۸'), '01012345678');
});

test('local numbers are accepted as typed', () => {
  for (const n of ['01012345678', '01112345678', '01212345678', '01512345678']) {
    assert.equal(isValidEgyptianMobile(n), true, n);
  }
});

test('numbers typed on an Arabic keyboard are accepted and normalised', () => {
  assert.equal(normalizeEgyptianMobile('٠١٠١٢٣٤٥٦٧٨'), '01012345678');
  assert.equal(isValidEgyptianMobile('٠١٠١٢٣٤٥٦٧٨'), true);
});

test('international forms are normalised to the local form', () => {
  for (const n of ['+201012345678', '+20 10 1234 5678', '00201012345678', '201012345678', '+20-10-1234-5678']) {
    assert.equal(normalizeEgyptianMobile(n), '01012345678', n);
    assert.equal(isValidEgyptianMobile(n), true, n);
  }
});

test('a number typed without the leading zero is accepted', () => {
  assert.equal(normalizeEgyptianMobile('1012345678'), '01012345678');
  assert.equal(isValidEgyptianMobile('1012345678'), true);
});

test('spaces, dashes and parentheses are ignored', () => {
  assert.equal(normalizeEgyptianMobile('010 1234-5678'), '01012345678');
  assert.equal(normalizeEgyptianMobile('(010) 12345678'), '01012345678');
});

test('invalid numbers are rejected', () => {
  for (const n of [
    '',
    '0101234567', // one digit short
    '010123456789', // one digit too many
    '01312345678', // 013 is not a mobile prefix
    '0221234567', // landline
    '+971501234567', // another country
    'abc',
    '01012345abc',
  ]) {
    assert.equal(isValidEgyptianMobile(n), false, n);
  }
});
