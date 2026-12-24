/** Egypt-only shipping rules, shared by the organization ShippingService and the product offers. */
export const EGYPT_STANDARD_SHIPPING_FEE = 50;
export const EGYPT_FREE_SHIPPING_THRESHOLD = 2000;

type DayRange = { readonly min: number; readonly max: number };

const days = ({ min, max }: DayRange) => ({
  '@type': 'QuantitativeValue',
  minValue: min,
  maxValue: max,
  unitCode: 'DAY',
});

/** What the cart charges to ship an order worth `subtotal` EGP. */
export const egyptShippingFee = (subtotal: number): number =>
  subtotal >= EGYPT_FREE_SHIPPING_THRESHOLD ? 0 : EGYPT_STANDARD_SHIPPING_FEE;

/** schema.org OfferShippingDetails for one unit at `price` EGP, written out in full on the offer. */
export function buildOfferShippingDetails(price: number, handling: DayRange, transit: DayRange) {
  return {
    '@type': 'OfferShippingDetails',
    shippingRate: {
      '@type': 'MonetaryAmount',
      value: egyptShippingFee(price),
      currency: 'EGP',
    },
    shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'EG' },
    deliveryTime: {
      '@type': 'ShippingDeliveryTime',
      handlingTime: days(handling),
      transitTime: days(transit),
    },
  };
}
