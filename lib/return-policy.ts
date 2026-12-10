/** Matches the refund policy page: returns are accepted within 14 days of delivery. */
export const RETURN_WINDOW_DAYS = 14;

/**
 * schema.org MerchantReturnPolicy shared by the product offers and the organization, so the two
 * can never disagree. Google recommends declaring it on the Organization as the business-wide
 * default and on the Offer only where a product differs.
 */
export function buildReturnPolicy() {
  return {
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'EG',
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: RETURN_WINDOW_DAYS,
    returnMethod: 'https://schema.org/ReturnByMail',
    returnFees: 'https://schema.org/FreeReturn',
  };
}
