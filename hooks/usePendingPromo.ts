import { useSyncExternalStore } from 'react';
import { getPendingPromo, subscribePendingPromo } from '@/lib/pending-promo';

/** The promo code waiting for the shopper to sign in, or null. Updates when it is set or cleared. */
export function usePendingPromo(): string | null {
  return useSyncExternalStore(subscribePendingPromo, getPendingPromo, () => null);
}
