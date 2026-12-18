import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadTs } from './helpers/load-ts.mjs';

const {
  HOME_PRODUCT_SECTIONS,
  resolveHomeProductSection,
  resolveHomeProductSections,
  buildHomeProductQuery,
} = await loadTs('../lib/home-links.ts', import.meta.url);

const root = new URL('..', import.meta.url).pathname;
const arHome = JSON.parse(readFileSync(join(root, 'locales/ar/home.json'), 'utf8'));

test('defines all 12 home product sections in the requested order with exact Arabic labels', () => {
  const expected = [
    { key: 'winterMoisturizers', kind: 'category', id: 33, label: 'مرطبات الشتاء' },
    { key: 'sunscreen', kind: 'category', id: 19, label: 'واقي الشمس' },
    { key: 'anua', kind: 'brand', id: 7, label: 'الأكثر طلباً من أنوا (Anua)' },
    { key: 'facialCleansers', kind: 'category', id: 2, label: 'غسولات الوجه' },
    { key: 'toners', kind: 'category', id: 27, label: 'التونر' },
    { key: 'serumsAmpoules', kind: 'category', id: 28, label: 'السيروم والأمبول' },
    { key: 'hairTreatments', kind: 'category', id: 12, label: 'ماسكات وعلاجات الشعر' },
    { key: 'advancedClinicals', kind: 'brand', id: 23, label: 'منتجات أدفانسد كلينيكالز (Advanced Clinicals)' },
    { key: 'eyeCare', kind: 'category', id: 30, label: 'العناية بمنطقة العين' },
    { key: 'acneCare', kind: 'category', id: 8, label: 'علاج الحبوب' },
    { key: 'skincareSets', kind: 'category', id: 42, label: 'بوكسات ومجموعات العناية' },
    { key: 'bodyMoisturizers', kind: 'category', id: 16, label: 'ترطيب الجسم' },
  ];

  assert.equal(HOME_PRODUCT_SECTIONS.length, 12);
  HOME_PRODUCT_SECTIONS.forEach((sec, idx) => {
    assert.equal(sec.key, expected[idx].key);
    assert.equal(sec.kind, expected[idx].kind);
    assert.equal(sec.id, expected[idx].id);
    assert.equal(arHome.homeSections[sec.key]?.title, expected[idx].label);
    assert.equal(arHome.homeSections[sec.key]?.viewAll, 'عرض الكل');
  });
});

test('resolves categories and brands dynamically by ID and falls back to Arabic path/name', () => {
  const brands = [
    { id: 7, nameAr: 'أنوا', slug: 'anua' },
    { id: 23, nameAr: 'أدفانسد كلينيكالز', slug: 'advanced-clinicals' },
  ];
  const categoryTree = [
    {
      id: 1,
      nameAr: 'مستحضرات العناية بالبشرة',
      slug: 'skin-care',
      children: [
        { id: 33, nameAr: 'لوشن ومرطب', slug: 'lotion-moisturizer' },
        {
          id: 18,
          nameAr: 'منتجات وقاية من الشمس',
          slug: 'sunscreen',
          children: [{ id: 19, nameAr: 'واقي شمس للوجه', slug: 'face-sunscreen' }],
        },
        // Simulate re-seeded ID for التونر والمواد القابضة
        { id: 99, nameAr: 'التونر والمواد القابضة', slug: 'toners-astringents' },
      ],
    },
  ];

  const resolved = resolveHomeProductSections(brands, categoryTree);

  assert.equal(resolved.winterMoisturizers.viewAllPath, '/category/lotion-moisturizer');
  assert.deepEqual(resolved.winterMoisturizers.filters, { categoryIds: [33] });
  assert.equal(
    decodeURIComponent(buildHomeProductQuery(resolved.winterMoisturizers.filters, 6)),
    'categoryIds[]=33&limit=6&page=1',
  );

  assert.equal(resolved.sunscreen.viewAllPath, '/category/face-sunscreen');
  assert.equal(resolved.anua.viewAllPath, '/brand/anua');
  assert.deepEqual(resolved.anua.filters, { brandIds: [7] });
  assert.equal(resolved.advancedClinicals.viewAllPath, '/brand/advanced-clinicals');

  // Matched dynamically via Arabic path when ID 27 is not present
  assert.deepEqual(resolved.toners.filters, { categoryIds: [99] });
  assert.equal(resolved.toners.viewAllPath, '/category/toners-astringents');

  // Fallback when API data is missing
  const fallback = resolveHomeProductSection(HOME_PRODUCT_SECTIONS[0], [], []);
  assert.deepEqual(fallback.filters, { categoryIds: [33] });
  assert.equal(fallback.viewAllPath, '/catalog?categoryIds=33');
});
