import type { LandingPageConfig } from '@/lib/landing-seo';
import type { TetraGlowProductData } from '../_types';
import { TETRA_GLOW_DATA } from './tetraGlowData';

const product = TETRA_GLOW_DATA;

/** Metadata, structured data and breadcrumb settings for this landing page. */
export const TETRA_GLOW_LANDING: LandingPageConfig<TetraGlowProductData> = {
  product,
  path: '/landing/tetra-glow',
  seo: {
    title: (isAr) => (isAr ? `${product.nameAr} | صفصافة` : `${product.nameEn} | Safsafah`),
    description: (isAr) =>
      isAr
        ? `تسوقي الآن ${product.nameAr} من صفصافة بأفضل سعر في مصر — ${product.price} جنيه فقط (بدلاً من ${product.originalPrice} جنيه). تركيبة رباعية الفعالية لتفتيح وتوحيد لون المناطق الحساسة والبكيني والإبطين بأمان ونعومة فائقة. توصيل خلال 3 إلى 7 أيام والدفع عند الاستلام في جميع محافظات مصر.`
        : `Shop ${product.nameEn} at Safsafah Egypt — only ${product.price} EGP (was ${product.originalPrice} EGP). Quad-action dermatological formula to safely brighten and unify delicate intimate zones and underarms. Delivery in 3-7 days & Cash on Delivery across all Egypt governorates.`,
    keywords: (isAr) =>
      isAr
        ? [
            'تيترا جلو',
            'كريم تفتيح المناطق الحساسة',
            'تفتيح البكيني',
            'تفتيح الإبطين',
            'تفتيح بين الفخذين',
            'كريم تفتيح مصر',
            'صفصافة',
            'تيترا جلو 50 جم',
            'كريم تفتيح المناطق الحساسة بدون هيدروكينون',
            'ترانيكساميك اسيد تفتيح',
          ]
        : [
            'tetra glow',
            'sensitive zone whitening cream',
            'bikini brightening cream egypt',
            'underarm whitening egypt',
            'inner thigh brightening',
            'safsafah egypt',
            'tetra glow 50g',
            'hydroquinone free whitening cream egypt',
            'tranexamic acid brightening',
            'lumiskin cream egypt',
          ],
    fallbackImage: '/products/tetra-glow/main.png',
    imageType: 'image/jpeg',
  },
  schema: {
    brand: 'Tetra Glow',
    manufacturer: 'Safsafah',
    sku: 'TETRA-GLOW-50G',
    mpn: 'TG-50G-001',
  },
  breadcrumb: {
    category: { ar: 'العناية بالبشرة', en: 'Skincare' },
    schemaLabel: { ar: 'تفتيح المناطق الحساسة', en: 'Sensitive Zone Care' },
    label: { ar: 'تفتيح المناطق الحساسة', en: 'Sensitive Zone Care' },
  },
};
