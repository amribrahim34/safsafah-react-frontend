import type { LandingPageConfig } from '@/lib/landing-seo';
import type { BojAquaFreshProductData } from '../_types';
import { BOJ_AQUA_FRESH_DATA } from './bojAquaFreshData';

const product = BOJ_AQUA_FRESH_DATA;

/** Metadata, structured data and breadcrumb settings for this landing page. */
export const BOJ_AQUA_FRESH_LANDING: LandingPageConfig<BojAquaFreshProductData> = {
  product,
  path: '/landing/beauty-of-joseon-relief-sun-aqua-fresh',
  seo: {
    title: (isAr) =>
      isAr
        ? 'واقي شمس بيوتي أوف جوسون أكوا فريش بالأرز وفيتامين B5 (50 مل) | صفصافة مصر'
        : 'Beauty of Joseon Relief Sun Aqua-fresh: Rice + B5 SPF50+ PA++++ 50ml | Safsafah Egypt',
    description: (isAr) =>
      isAr
        ? `اطلبي الآن واقي شمس بيوتي أوف جوسون أكوا فريش الأصلي في مصر بسعر ${product.price} جنيه فقط (بدلاً من ${product.originalPrice} جنيه بخصم ${product.discountPercentage}٪). تركيبة مائية خفيفة بـ 30٪ ماء بذور الأرز وفيتامين B5 لحماية SPF50+ PA++++ بدون أثر أبيض أو لمعان دهني. توصيل خلال 3 إلى 7 أيام والدفع عند الاستلام.`
        : `Shop 100% authentic Beauty of Joseon Relief Sun Aqua-fresh: Rice + B5 SPF50+ PA++++ (50ml) at Safsafah Egypt — only ${product.price} EGP (was ${product.originalPrice} EGP, save ${product.discountPercentage}%). Featherlight watery Korean sunscreen with zero white cast for oily & acne-prone skin. Delivery in 3-7 days & Cash on Delivery.`,
    keywords: (isAr) =>
      isAr
        ? [
            'بيوتي أوف جوسون أكوا فريش',
            'واقي شمس بيوتي أوف جوسون الأزرق',
            'سعر واقي شمس بيوتي أوف جوسون في مصر',
            'بيوتي أوف جوسون ريليف صن أكوا فريش',
            'واقي شمس بالأرز وفيتامين B5',
            'أفضل واقي شمس للبشرة الدهنية في مصر',
            'صن بلوك كوري بدون أثر أبيض',
            'beauty of joseon relief sun aqua fresh egypt',
            'بيوتي أوف جوسون الأصلي صفصافة',
            'واقي شمس للبشرة المعرضة للحبوب',
          ]
        : [
            'beauty of joseon relief sun aqua fresh',
            'beauty of joseon aqua fresh price egypt',
            'beauty of joseon rice b5 sunscreen egypt',
            'korean sunscreen oily skin egypt',
            'zero white cast sunscreen spf50 pa++++',
            'beauty of joseon blue sunscreen',
            'safsafah beauty of joseon',
            'authentic k beauty sunscreen egypt',
          ],
    fallbackImage: '/products/boj-aqua-fresh/main.jpg',
    imageType: 'image/jpeg',
  },
  schema: {
    brand: 'Beauty of Joseon',
    sku: `BOJ-AQUA-FRESH-${product.id}`,
    mpn: 'BOJ-RS-AQUA-50ML',
  },
  breadcrumb: {
    category: { ar: 'الوقاية من الشمس', en: 'Sun Care' },
    schemaLabel: { ar: 'بيوتي أوف جوسون أكوا فريش (50 مل)', en: 'BOJ Relief Sun Aqua-fresh 50ml' },
    label: { ar: 'بيوتي أوف جوسون أكوا فريش (50 مل)', en: 'BOJ Relief Sun Aqua-fresh 50ml' },
  },
};
