import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { localizedName } = await loadTs('../lib/localized-name.ts', import.meta.url);

test('Arabic shows the Arabic name then the English one; English is unchanged', () => {
  const brand = { nameAr: 'سيرافي', nameEn: 'CeraVe' };

  assert.equal(localizedName(brand, 'ar'), 'سيرافي CeraVe');
  assert.equal(localizedName(brand, 'en'), 'CeraVe');
});

test('a name is not repeated and a missing one is not padded', () => {
  assert.equal(localizedName({ nameAr: 'COSRX', nameEn: 'Cosrx' }, 'ar'), 'COSRX');
  assert.equal(localizedName({ nameAr: 'سيروم PDRN', nameEn: 'PDRN' }, 'ar'), 'سيروم PDRN');
  assert.equal(localizedName({ nameAr: 'ترطيب', nameEn: '' }, 'ar'), 'ترطيب');
  assert.equal(localizedName({ nameAr: null, nameEn: 'Serum' }, 'ar'), 'Serum');
  assert.equal(localizedName({ nameAr: 'سيروم' }, 'en'), 'سيروم');
  assert.equal(localizedName({}, 'ar'), '');
});

test('snake_case payloads work too', () => {
  assert.equal(localizedName({ name_ar: 'جاف', name_en: 'Dry' }, 'ar'), 'جاف Dry');
});

test('English that would reorder inside Arabic text is isolated', () => {
  assert.equal(localizedName({ nameAr: 'دكتور', nameEn: '345 Relief' }, 'ar'), 'دكتور \u2066345 Relief\u2069');
  assert.equal(localizedName({ nameAr: 'حمض', nameEn: 'Acid (BHA)' }, 'ar'), 'حمض \u2066Acid (BHA)\u2069');
});
