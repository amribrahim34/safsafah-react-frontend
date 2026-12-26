'use client';

import { useEffect } from 'react';
import { trackGift } from '@/lib/gift-tracking';

/**
 * The page's only client code: reports the view, and clicks on links marked with data attributes,
 * so every button stays a plain server-rendered link.
 */
export default function GiftTracking({ page }: { page: string }) {
  useEffect(() => {
    trackGift('gift_page_view', { gift_page: page });
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a[data-gift]') as HTMLElement | null;
      if (!link) return;
      const { gift, box, position, price } = link.dataset;
      if (gift === 'whatsapp') trackGift('gift_whatsapp_click', { gift_page: page });
      else if (box) trackGift('gift_box_select', { gift_page: page, box_slug: box, position: Number(position), price: Number(price) });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [page]);

  return null;
}
