import type { LandingPageConfig } from '@/lib/landing-seo';
import type { VichyNormadermProductData } from '../_types';
import { VICHY_NORMADERM_DATA } from './vichyNormadermData';

const product = VICHY_NORMADERM_DATA;

/** Metadata, structured data and breadcrumb settings for this landing page. */
export const VICHY_NORMADERM_LANDING: LandingPageConfig<VichyNormadermProductData> = {
  product,
  path: '/landing/vichy-normaderm',
  seo: {
    title: (isAr) => (isAr ? `${product.nameAr} | صفصافة` : `${product.nameEn} | Safsafah`),
    description: (isAr) =>
      isAr
        ? `تسوقي الآن ${product.nameAr} من صفصافة بأفضل سعر في مصر — ${product.price} جنيه فقط (بدلاً من ${product.originalPrice} جنيه بخصم ${product.discountPercentage}٪). جل منقي بقاعدة نباتية خالٍ من السلفات والصابون والكحول بدرجة حموضة 5.5 مع حمض الساليسيليك ومعادن الزنك والنحاس والبروبيوتيك. توصيل خلال 3 إلى 7 أيام والدفع عند الاستلام.`
        : `Shop ${product.nameEn} at Safsafah Egypt — only ${product.price} EGP (was ${product.originalPrice} EGP, save ${product.discountPercentage}%). Sulfate-, soap- & alcohol-free purifying gel at physiological pH 5.5 with Salicylic Acid, Zinc & Copper minerals & Bifidus probiotic. Delivery in 3-7 days & Cash on Delivery.`,
    keywords: (isAr) =>
      isAr
        ? [
            'فيشي نورماديرم',
            'فيشي نورماديرم فيتوسوليوشن',
            'غسول فيشي للبشرة الدهنية',
            'غسول فيشي 200 مل',
            'غسول حب الشباب فيشي',
            'غسول ساليسيليك اسيد',
            'غسول خالي من السلفات',
            'غسول للرؤوس السوداء والمسام',
            'سعر غسول فيشي في مصر',
            'صفصافة غسول فيشي',
            'vichy normaderm egypt',
          ]
        : [
            'vichy normaderm',
            'normaderm phytosolution',
            'vichy normaderm daily purifying gel',
            'salicylic acid cleanser egypt',
            'sulfate free cleanser oily skin',
            'acne cleanser egypt',
            'vichy cleanser 200ml',
            'safsafah vichy normaderm',
            'oily skin face wash egypt',
          ],
    fallbackImage: '/products/vichy-normaderm/main.png',
    imageType: 'image/png',
  },
  schema: {
    brand: 'Vichy Laboratoires',
    sku: `VICHY-NORMADERM-${product.id}`,
    mpn: 'VICHY-NORM-200ML',
  },
  breadcrumb: {
    category: { ar: 'العناية بالبشرة', en: 'Skincare' },
    schemaLabel: { ar: 'غسول فيشي نورماديرم', en: 'Vichy Normaderm Cleanser' },
    label: { ar: 'فيشي نورماديرم 200مل', en: 'Vichy Normaderm 200ml' },
  },
};
