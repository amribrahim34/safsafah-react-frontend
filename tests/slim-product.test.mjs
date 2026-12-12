import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { slimProductForListing } = await loadTs('../lib/slim-product.ts', import.meta.url);

const full = {
  id: 7,
  slugAr: 'منتج',
  slugEn: 'product',
  nameAr: 'منتج',
  nameEn: 'Product',
  descriptionAr: 'ن'.repeat(5000),
  descriptionEn: 'd'.repeat(5000),
  sku: 'SKU-1',
  gtin13: '1234567890123',
  brand: { id: 3, slug: 'brand', nameAr: 'ب', nameEn: 'Brand', logo: '/logo.png', createdAt: 'x', updatedAt: 'y' },
  price: 400,
  originalPrice: 500,
  discount: 100,
  discountPercentage: 20,
  finalPrice: 400,
  image: '/img.jpg',
  images: ['/a.jpg', '/b.jpg'],
  media: [{ id: 1, url: '/m.jpg' }],
  reviews: [{ id: 1, comment: 'great' }],
  averageRating: 4.5,
  ratingCount: 12,
  inStock: true,
  stock: 9,
  isInWishlist: false,
  categories: [{ id: 1, nameAr: 'ف', nameEn: 'Cat', slug: 'cat', image: '/c.png', parentId: null }],
  category: { id: 1, nameAr: 'ف', nameEn: 'Cat', slug: 'cat' },
  productType: 'skin',
  skinTypes: [{ id: 2, nameAr: 'ج', nameEn: 'Dry' }],
  hairTypes: [{ id: 8, nameAr: 'ش', nameEn: 'Curly hair', target: 'hair' }],
  hairConcerns: [{ id: 9, nameAr: 'ت', nameEn: 'Frizz' }],
  activeIngredients: [{ id: 1, nameEn: 'HA' }],
  skinConcerns: ['acne'],
  usage: { ar: 'x', en: 'y' },
  ingredients: ['a', 'b'],
};

test('the heavy fields never reach the client component', () => {
  const slim = slimProductForListing(full);
  for (const heavy of ['descriptionAr', 'descriptionEn', 'media', 'images', 'reviews', 'sku', 'gtin13', 'activeIngredients', 'skinConcerns', 'hairConcerns', 'usage', 'ingredients', 'ratingCount']) {
    assert.ok(!(heavy in slim), `${heavy} should not be serialized`);
  }
  assert.ok(JSON.stringify(slim).length < JSON.stringify(full).length / 10);
});

test('everything a card and the filters read is kept', () => {
  const slim = slimProductForListing(full);
  assert.equal(slim.id, 7);
  assert.equal(slim.slugEn, 'product');
  assert.equal(slim.slugAr, 'منتج');
  assert.equal(slim.nameEn, 'Product');
  assert.deepEqual(slim.brand, { id: 3, slug: 'brand', nameAr: 'ب', nameEn: 'Brand' });
  assert.deepEqual([slim.price, slim.originalPrice, slim.discount, slim.discountPercentage, slim.finalPrice], [400, 500, 100, 20, 400]);
  assert.equal(slim.image, '/img.jpg');
  assert.equal(slim.averageRating, 4.5);
  assert.equal(slim.inStock, true);
  assert.equal(slim.stock, 9);
  assert.equal(slim.isInWishlist, false);
});

test('category and skin-type filters still work on the slim objects', () => {
  const slim = slimProductForListing(full);
  assert.ok(slim.categories.some((c) => c.id === 1));
  assert.ok(slim.skinTypes.some((s) => s.id === 2));
  assert.deepEqual(slim.hairTypes, [{ id: 8, nameAr: 'ش', nameEn: 'Curly hair' }], 'hair types are kept, slimmed');
  assert.equal(slim.productType, 'skin');
  assert.deepEqual(slim.categories[0], { id: 1, nameAr: 'ف', nameEn: 'Cat' });
  assert.deepEqual(slim.category, { id: 1, nameAr: 'ف', nameEn: 'Cat' });
});

test('missing optional data stays missing instead of becoming null or undefined keys', () => {
  const slim = slimProductForListing({ id: 1, nameAr: 'أ', nameEn: 'A', price: 10, image: '/i.jpg' });
  assert.deepEqual(Object.keys(slim).sort(), ['id', 'image', 'nameAr', 'nameEn', 'price']);
});

test('invalid taxonomy entries are dropped rather than crashing', () => {
  const slim = slimProductForListing({
    id: 1, nameAr: 'أ', nameEn: 'A', price: 10, image: '/i.jpg',
    categories: [null, { id: 'x', nameAr: '', nameEn: '' }, { id: 4, nameAr: 'د', nameEn: 'D' }],
    skinTypes: undefined,
  });
  assert.deepEqual(slim.categories, [{ id: 4, nameAr: 'د', nameEn: 'D' }]);
  assert.ok(!('skinTypes' in slim));
});

test('the original product is not mutated', () => {
  const copy = JSON.parse(JSON.stringify(full));
  slimProductForListing(full);
  assert.deepEqual(full, copy);
});
