import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { offerFromApiProduct, offerPriceText, isOrderable, UNLISTED_OFFER } = await loadTs(
  '../lib/landing-offer.ts',
  import.meta.url,
);

test('a product without a running discount shows one price and no percentage', () => {
  const offer = offerFromApiProduct({ price: 800, finalPrice: 800, inStock: true });
  assert.deepEqual({ ...offer }, { listed: true, inStock: true, price: 800, originalPrice: 800, discountPercentage: 0 });
  assert.equal(offerPriceText(offer, false), ' for 800 EGP');
});

test('a running discount comes from the backend prices', () => {
  const offer = offerFromApiProduct({ price: '850.00', finalPrice: 722.5, inStock: true });
  assert.equal(offer.price, 722.5);
  assert.equal(offer.originalPrice, 850);
  assert.equal(offer.discountPercentage, 15);
});

test('out of stock and unlisted products cannot be ordered', () => {
  assert.equal(isOrderable(offerFromApiProduct({ price: 100, finalPrice: 100, inStock: false })), false);
  assert.equal(isOrderable(UNLISTED_OFFER), false);
  assert.equal(offerPriceText(UNLISTED_OFFER, true), '');
});

test('a response without a usable price is rejected, not shown as free', () => {
  assert.equal(offerFromApiProduct({ price: 0 }), null);
  assert.equal(offerFromApiProduct({}), null);
  assert.equal(offerFromApiProduct(null), null);
});
