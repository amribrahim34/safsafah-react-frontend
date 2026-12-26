'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { boxesService } from '@/lib/api/services/boxes.service';
import { guestBoxes, readGuestBoxes } from '@/lib/guest-boxes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setCart } from '@/store/slices/cartsSlice';
import type { BoxCard, BoxMeta, GiftBox, GuestBoxLine } from '@/types/api/box.types';

export interface BoxLine {
  key: string;
  /** null: the box is no longer sold. */
  box: GiftBox | null;
  card: BoxCard;
}

const cardOf = (line: BoxCard): BoxCard => ({
  cardFrom: line.cardFrom,
  cardTo: line.cardTo,
  cardMessage: line.cardMessage,
  neededBy: line.neededBy,
  shipsToRecipient: line.shipsToRecipient,
  recipientPhone: line.recipientPhone,
  giftPageSlug: line.giftPageSlug,
});

/**
 * The boxes in the shopper's cart: from the server cart when signed in, otherwise from this browser
 * with today's prices fetched for each.
 */
export function useCartBoxes() {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const serverBoxes = useAppSelector((state) => state.cart.cart?.boxes);
  const stored = useSyncExternalStore(guestBoxes.subscribe, readGuestBoxes, guestBoxes.server);
  const [fetched, setFetched] = useState<Record<string, GiftBox | null>>({});
  const [meta, setMeta] = useState<BoxMeta | null>(null);

  const slugs = [...new Set(stored.map((l) => l.slug))].join('|');
  useEffect(() => {
    if (!slugs) return;
    let cancelled = false;
    slugs.split('|').forEach((slug) => {
      boxesService
        .getBox(slug)
        .catch(() => null)
        .then((box) => {
          if (!cancelled) setFetched((current) => ({ ...current, [slug]: box }));
        });
    });
    return () => {
      cancelled = true;
    };
  }, [slugs]);

  const hasBoxes = stored.length > 0 || !!serverBoxes?.length;
  useEffect(() => {
    if (hasBoxes) boxesService.getMeta().then(setMeta).catch(() => {});
  }, [hasBoxes]);

  const guestLine = (l: GuestBoxLine): BoxLine => ({ key: l.key, box: fetched[l.slug] ?? null, card: cardOf(l) });
  const lines: BoxLine[] = isAuthenticated
    ? (serverBoxes ?? []).map((l) => ({ key: String(l.id), box: l.box, card: cardOf(l) }))
    : stored.map(guestLine);

  const update = useCallback(
    async (key: string, card: BoxCard) => {
      if (isAuthenticated) {
        dispatch(setCart(await boxesService.updateInCart(Number(key), card)));
      } else {
        // One delivery choice for the whole order, as the server does for signed-in carts.
        readGuestBoxes().forEach((l) =>
          guestBoxes.update(l.key, l.key === key ? card : { shipsToRecipient: card.shipsToRecipient, recipientPhone: card.recipientPhone }),
        );
      }
    },
    [isAuthenticated, dispatch],
  );

  const remove = useCallback(
    async (key: string) => {
      if (isAuthenticated) dispatch(setCart(await boxesService.removeFromCart(Number(key))));
      else guestBoxes.remove(key);
    },
    [isAuthenticated, dispatch],
  );

  return {
    lines,
    meta,
    /** Boxes added before signing in that the account has not taken (a date that is now too early, say). */
    unsynced: isAuthenticated ? stored.map(guestLine) : [],
    loading: !isAuthenticated && stored.some((l) => fetched[l.slug] === undefined),
    update,
    remove,
  };
}
