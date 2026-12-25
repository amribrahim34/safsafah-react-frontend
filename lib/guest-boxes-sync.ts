/** Moves the boxes a guest added into the account's cart. Ones the server refuses stay in the browser. */
import { boxesService } from '@/lib/api/services/boxes.service';
import { guestBoxes, readGuestBoxes } from '@/lib/guest-boxes';
import type { CartResponse } from '@/types';

export async function syncGuestBoxes(): Promise<{ cart: CartResponse | null; error: string | null }> {
  let cart: CartResponse | null = null;
  let error: string | null = null;
  for (const line of readGuestBoxes()) {
    const { key, slug: _slug, ...request } = line;
    void _slug;
    const { boxId, ...card } = request;
    try {
      cart = await boxesService.addToCart(boxId, card);
      guestBoxes.remove(key);
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  }
  return { cart, error };
}
