import type { LandingPageConfig } from '@/lib/landing-seo';
import type { CicaplastProductData } from '../_types';
import { CICAPLAST_DATA } from './cicaplastData';

const product = CICAPLAST_DATA;

/** Metadata, structured data and breadcrumb settings for this landing page. */
export const CICAPLAST_LANDING: LandingPageConfig<CicaplastProductData> = {
  product,
  path: '/landing/cicaplast-baume-b5',
  seo: {
    title: (isAr) => (isAr ? `${product.nameAr} | صفصافة` : `${product.nameEn} | Safsafah`),
    description: (isAr) =>
      isAr
        ? `تسوقي الآن ${product.nameAr} من صفصافة بأفضل سعر في مصر — ${product.price} جنيه فقط (بدلاً من ${product.originalPrice} جنيه بخصم ${product.discountPercentage}٪). بلسم مرمم فائق بالبانثينول 5٪ وتريبيوما وماديكاسوسايد لعلاج الجفاف والتهيج والتشققات للوجه والجسم والشفاه. توصيل خلال 3 إلى 7 أيام والدفع عند الاستلام.`
        : `Shop ${product.nameEn} at Safsafah Egypt — only ${product.price} EGP (was ${product.originalPrice} EGP, save ${product.discountPercentage}%). Dermatological ultra-repairing multi-purpose balm with 5% Panthenol, Madecassoside & Tribioma for irritated skin, face, body & lips. Delivery in 3-7 days & Cash on Delivery.`,
    keywords: (isAr) =>
      isAr
        ? [
            'لاروش بوزيه سيكابلاست',
            'سيكابلاست بوم b5',
            'سيكابلاست بوم b5 بلس',
            'كريم سيكابلاست للوجه',
            'سيكابلاست للشفاه والجسم',
            'مرمم حاجز البشرة',
            'كريم لاروش بوزيه للترميم',
            'سعر سيكابلاست 100 مل في مصر',
            'صفصافة لاروش بوزيه',
            'cicaplast baume b5 egypt',
            'كريم لعلاج حروق الليزر والتقشير',
            'كريم تسلخات الرضع سيكابلاست',
          ]
        : [
            'cicaplast baume b5+',
            'la roche posay cicaplast egypt',
            'cicaplast baume b5 100ml price egypt',
            'barrier repair balm egypt',
            'soothing multi purpose balm',
            'madecassoside panthenol cream',
            'safsafah cicaplast',
            'cicaplast for babies diaper rash',
            'post laser soothing balm egypt',
          ],
    fallbackImage: '/products/cicaplast-b5/main.jpg',
    imageType: 'image/jpeg',
  },
  schema: {
    brand: 'La Roche-Posay',
    sku: `LRP-CICAPLAST-${product.id}`,
    mpn: 'LRP-CICA-B5PLUS-100ML',
  },
  breadcrumb: {
    category: { ar: 'العناية بالبشرة', en: 'Skincare' },
    schemaLabel: { ar: 'سيكابلاست بوم +B5', en: 'Cicaplast Baume B5+' },
    label: { ar: 'سيكابلاست بوم +B5 (100 مل)', en: 'Cicaplast Baume B5+ 100ml' },
  },
};
