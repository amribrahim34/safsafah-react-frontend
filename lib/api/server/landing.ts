import { cache } from 'react';
import { offerFromApiProduct, UNLISTED_OFFER, type LandingOffer } from '@/lib/landing-offer';
import { fetchApiJson } from './collections';

/** Short enough that a price or stock change in the admin shows up within minutes. */
const LANDING_REVALIDATE_SECONDS = 300;

/**
 * Live price and availability of a landing page's product.
 *
 * A temporary API failure throws on purpose. Once a price has been fetched, Next.js keeps serving
 * that cached response when a refresh fails; with nothing cached, the shopper gets the error page
 * and its retry button rather than a page with a wrong or missing price.
 */
export const getLandingOffer = cache(async (productId: number): Promise<LandingOffer> => {
  const res = await fetchApiJson<unknown>(`/products/${productId}`, {
    revalidate: LANDING_REVALIDATE_SECONDS,
    tags: ['home-products'],
  });
  if (res.status === 'not_found') return UNLISTED_OFFER;

  const offer = res.status === 'ok' ? offerFromApiProduct(res.data) : null;
  if (!offer) throw new Error(`Could not load the price of landing product ${productId}`);
  return offer;
});

/** A landing page's written content merged with what the backend currently sells it for. */
export async function getLandingProduct<P extends { id: number }>(content: P): Promise<P & LandingOffer> {
  return { ...content, ...(await getLandingOffer(content.id)) };
}
