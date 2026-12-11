import type { Bilingual } from '@/components/landing/types';

/** Arabic and English copy for DrAltheaHero. Edit the text here, not in the component. */
export const DR_ALTHEA_HERO_COPY = {
  deliveryIn37Days: {
    ar: 'توصيل خلال 3 إلى 7 أيام والدفع عند الاستلام في جميع المحافظات',
    en: 'Delivery in 3–7 Days & Cash on Delivery Available Across Egypt',
  },
  addToWishlist: {
    ar: 'أضف إلى المفضلة',
    en: 'Add to Wishlist',
  },
} satisfies Record<string, Bilingual>;
