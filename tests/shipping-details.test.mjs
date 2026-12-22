import test from 'node:test';
import assert from 'node:assert/strict';
import { loadTs } from './helpers/load-ts.mjs';

const { buildOfferShippingDetails } = await loadTs('../lib/offer-shipping.ts', import.meta.url);

const days = (minValue, maxValue) => ({ '@type': 'QuantitativeValue', minValue, maxValue, unitCode: 'DAY' });

test('offer shipping is inlined: rate, Egypt destination and delivery time', () => {
  assert.deepEqual(buildOfferShippingDetails(500, { min: 1, max: 2 }, { min: 2, max: 5 }), {
    '@type': 'OfferShippingDetails',
    shippingRate: { '@type': 'MonetaryAmount', value: 50, currency: 'EGP' },
    shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'EG' },
    deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: days(1, 2), transitTime: days(2, 5) },
  });
});

test('shipping costs 50 EGP under 2,000 EGP and is free from 2,000', () => {
  const rate = (price) => buildOfferShippingDetails(price, { min: 1, max: 2 }, { min: 2, max: 5 }).shippingRate.value;
  assert.equal(rate(1999.99), 50);
  assert.equal(rate(2000), 0);
  assert.equal(rate(3500), 0);
});
