import type { Bilingual } from '@/components/landing/types';

/** Arabic and English copy for TetraGlowHero. Edit the text here, not in the component. */
export const TETRA_GLOW_HERO_COPY = {
  exclusiveTetraGlow: {
    ar: 'منتج حصري · تيترا جلو',
    en: 'Exclusive · Tetra Glow',
  },
  addToWishlist: {
    ar: 'إضافة إلى المفضلة',
    en: 'Add to wishlist',
  },
  cashOnDeliveryAvailable: {
    ar: 'الدفع عند الاستلام متاح',
    en: 'Cash on Delivery Available',
  },
} satisfies Record<string, Bilingual>;
