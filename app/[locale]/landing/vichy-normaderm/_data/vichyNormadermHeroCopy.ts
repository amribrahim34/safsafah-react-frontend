import type { Bilingual } from '@/components/landing/types';

/** Arabic and English copy for VichyNormadermHero. Edit the text here, not in the component. */
export const VICHY_NORMADERM_HERO_COPY = {
  inStockForImmediateDelivery: {
    ar: 'متوفر بالمخزن للشحن الفوري',
    en: 'In Stock for Immediate Delivery',
  },
  fastShippingCashOnDelivery: {
    ar: 'شحن سريع والدفع عند الاستلام متاح في جميع المحافظات',
    en: 'Fast Shipping & Cash on Delivery Available across Egypt',
  },
  addToWishlist: {
    ar: 'أضف إلى المفضلة',
    en: 'Add to Wishlist',
  },
} satisfies Record<string, Bilingual>;
