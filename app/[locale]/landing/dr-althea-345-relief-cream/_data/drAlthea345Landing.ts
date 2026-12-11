import type { LandingPageConfig } from '@/lib/landing-seo';
import type { DrAlthea345ProductData } from '../_types';
import { DR_ALTHEA_345_DATA } from './drAlthea345Data';

const product = DR_ALTHEA_345_DATA;

/** Metadata, structured data and breadcrumb settings for this landing page. */
export const DR_ALTHEA_345_LANDING: LandingPageConfig<DrAlthea345ProductData> = {
  product,
  path: '/landing/dr-althea-345-relief-cream',
  seo: {
    title: (isAr) =>
      isAr
        ? 'كريم دكتور ألثيا 345 ريليف الأصلي لتهدئة وترميم البشرة 50 مل | صفصافة مصر'
        : 'Dr. Althea 345 Relief Cream 50ml — Barrier & Post-Acne Care | Safsafah Egypt',
    description: (isAr) =>
      isAr
        ? `تسوقي الآن ${product.nameAr} الأصلي من صفصافة بسعر ${product.price} جنيه فقط (بدلاً من ${product.originalPrice} جنيه بخصم ${product.discountPercentage}٪). مرطب كوري خفيف لا يسد المسام بتركيبة 3-4-5 الرسمية بالريسفيراترول والنياسيناميد والسيراميد NP ومياه شجرة الشاي والسنتيلا والـ PDRN. توصيل خلال 3 إلى 7 أيام والدفع عند الاستلام.`
        : `Shop 100% authentic ${product.nameEn} at Safsafah Egypt — only ${product.price} EGP (was ${product.originalPrice} EGP, save ${product.discountPercentage}%). Clinically tested non-comedogenic 3-4-5 moisturizer with Resveratrol, Niacinamide, Ceramide NP, PDRN & Tea Tree/Centella waters. Delivery in 3-7 days & Cash on Delivery.`,
    keywords: (isAr) =>
      isAr
        ? [
            'دكتور ألثيا 345',
            'كريم دكتور ألثيا 345 ريليف',
            'سعر كريم دكتور ألثيا 345 في مصر',
            'كريم 345 لعلاج آثار الحبوب',
            'كريم ترميم حاجز البشرة الكوري',
            'dr althea 345 relief cream egypt',
            'صفصافة دكتور ألثيا',
            'مرطب للبشرة الحساسة والمعرضة للحبوب',
          ]
        : [
            'dr althea 345 relief cream',
            'dr althea 345 relief cream 50ml egypt',
            'dr althea 345 price egypt',
            'post acne barrier repair cream egypt',
            'korean soothing gel cream oily skin',
            'safsafah dr althea 345',
            'vegan fragrance free barrier cream',
          ],
    fallbackImage: '/products/dr-althea-345/main.jpg',
    imageType: 'image/jpeg',
  },
  schema: {
    brand: 'Dr. Althea',
    sku: `DR-ALTHEA-345-${product.id}`,
    mpn: 'DRA-345-RELIEF-50ML',
  },
  breadcrumb: {
    category: { ar: 'العناية بالبشرة', en: 'Skincare' },
    schemaLabel: { ar: 'دكتور ألثيا كريم 345 ريليف', en: 'Dr. Althea 345 Relief Cream' },
    label: { ar: 'دكتور ألثيا 345 ريليف (50 مل)', en: 'Dr. Althea 345 Relief 50ml' },
  },
};
