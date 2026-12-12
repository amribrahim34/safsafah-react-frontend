import type { Bilingual } from '@/components/landing/types';

/** Arabic and English copy for CicaplastHero. Edit the text here, not in the component. */
export const CICAPLAST_HERO_COPY = {
  fastShippingCashOnDelivery: {
    ar: 'شحن سريع والدفع عند الاستلام متاح في جميع المحافظات',
    en: 'Fast Shipping & Cash on Delivery Available across Egypt',
  },
  addToWishlist: {
    ar: 'أضف إلى المفضلة',
    en: 'Add to Wishlist',
  },
} satisfies Record<string, Bilingual>;
