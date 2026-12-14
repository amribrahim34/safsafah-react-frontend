import {
  calculateShipping,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
  type LandingBundle,
  type LandingProductContent,
} from '@/components/landing/types';
import { offerPriceText } from '@/lib/landing-offer';
import type { LandingPageConfig } from '@/lib/landing-seo';

const IMAGES = '/products/karseell-purple-mask';

/** The plain packshot, for places too small for an advert: the sticky bar. */
export const jarImage = (product: LandingProductContent) => product.images.find((i) => i.id === 'jar')!;

/**
 * Written content only. Price and stock come from the backend (product 453).
 *
 * Every claim here is printed on the jar or written in the catalog description, except "paraben
 * free": the jar's front says it, but retailers' ingredient lists include methyl and propyl
 * parabens, so it is left out until the back label is checked. The product has no reviews of our
 * own; the Noon ones are in karseellReviews.ts.
 */
export const KARSEELL_PRODUCT: LandingProductContent & { sku: string; brand: string } = {
  id: 453,
  sku: 'KRSL0006',
  brand: 'Karseell',
  slug: 'karseell-purple-hair-mask',
  nameAr: 'كارسيل ماسك ماكا إيسنس البنفسجي لإصلاح الشعر المصبوغ 500 مل',
  nameEn: 'Karseell Maca Essence Purple Mask for Repairing Colored Hair 500ml',
  taglineAr: 'ماسك بنفسجي للشعر الأشقر والمسحوب لونه والرمادي، يقلّل الاصفرار ويرطّب الشعر.',
  taglineEn: 'A purple mask for blonde, bleached and grey hair that tones down yellow and moisturises.',
  size: '500 ml',
  rating: 0,
  ratingCount: 0,
  images: [
    {
      id: 'model',
      src: `${IMAGES}/model.jpg`,
      altAr: 'صورة دعائية من كارسيل: موديل بشعر فضي جنب برطمان الماسك البنفسجي',
      altEn: 'Karseell advert: a model with silver hair next to the purple mask jar',
      captionAr: 'صورة دعائية من كارسيل',
      captionEn: 'Karseell advert',
      bare: true,
    },
    {
      id: 'jar',
      src: `${IMAGES}/jar.jpg`,
      altAr: 'برطمان ماسك كارسيل ماكا إيسنس البنفسجي 500 مل',
      altEn: 'Karseell Maca Essence purple hair mask, 500 ml jar',
      captionAr: 'العبوة 500 مل',
      captionEn: '500 ml jar',
    },
    {
      id: 'studio',
      src: `${IMAGES}/studio.jpg`,
      altAr: 'برطمان الماسك مع علامات: خالي من السلفات، غير مختبر على الحيوانات، بدون مطلقات الفورمالديهايد',
      altEn: 'The jar with sulfate free, cruelty free and no formaldehyde donors badges',
      captionAr: 'من صور كارسيل',
      captionEn: 'From Karseell',
      bare: true,
    },
    {
      id: 'shades',
      src: `${IMAGES}/shades.jpg`,
      altAr: 'صور دعائية لدرجات شعر أشقر بلاتيني وفضي',
      altEn: 'Advert photos of platinum blonde and silver hair',
      // The platinum in these photos comes from bleaching, not from the mask.
      captionAr: 'صور دعائية، الماسك مش بيفتّح الشعر',
      captionEn: 'Advert photos. The mask does not lighten',
      bare: true,
    },
  ],
  ingredients: [],
  reviews: [],
  highlightsAr: ['يقلّل الاصفرار في الشعر الأشقر', 'يرطّب ويسيب الشعر ناعم ولامع', 'خالي من السلفات والفوسفات'],
  highlightsEn: ['Tones down yellow in blonde hair', 'Leaves hair soft and shiny', 'Sulfate and phosphate free'],
  safetyBadgesAr: ['خالي من السلفات', 'خالي من الفوسفات'],
  safetyBadgesEn: ['Sulfate free', 'Phosphate free'],
  faqs: [
    {
      id: 'dye',
      category: 'safety',
      questionAr: 'هل الماسك بيصبغ الشعر أو بيفتّحه؟',
      questionEn: 'Does the mask dye or lighten hair?',
      answerAr:
        'لا. ده مش صبغة ومش بيفتّح الشعر. الصبغة البنفسجية اللي فيه بتهدّي الدرجة الصفرا على سطح الشعر، وتأثيرها بيقل مع الغسيل.',
      answerEn:
        'No. It is not a hair dye and it does not lighten. Its violet pigment softens yellow tones on the surface of the hair, and the effect fades with washing.',
    },
    {
      id: 'time',
      category: 'usage',
      questionAr: 'أسيبه على شعري قد إيه؟',
      questionEn: 'How long do I leave it on?',
      answerAr: 'من 5 لـ 10 دقايق. ابدئي بـ 5 دقايق أول مرة، ولو عايزة تأثير أقوى زوّدي المرة اللي بعدها.',
      answerEn: '5 to 10 minutes. Start with 5 the first time and leave it longer next time if you want more toning.',
    },
    {
      id: 'often',
      category: 'usage',
      questionAr: 'أستخدمه كام مرة في الأسبوع؟',
      questionEn: 'How often should I use it?',
      answerAr: 'مرة أو مرتين في الأسبوع بعد الشامبو.',
      answerEn: 'Once or twice a week, after shampooing.',
    },
    {
      id: 'orange',
      category: 'results',
      questionAr: 'بيشيل الدرجة البرتقالي كمان؟',
      questionEn: 'Does it remove orange tones too?',
      answerAr:
        'البنفسجي شغلته الأساسية الأصفر. لو شعرك طالع برتقالي واضح، ده محتاج تونر أزرق أو تعديل عند الكوافير.',
      answerEn:
        'Violet mainly works on yellow. Clearly orange hair needs a blue toner or a correction at the salon.',
    },
    {
      id: 'hands',
      category: 'safety',
      questionAr: 'هل بيلوّن الإيدين؟',
      questionEn: 'Will it stain my hands?',
      answerAr: 'ممكن، لأنه فيه صبغة بنفسجية. البسي جوانتي أو اغسلي إيدك على طول بعد ما توزعيه.',
      answerEn: 'It can, because of the violet pigment. Wear gloves or wash your hands right after applying.',
    },
    {
      id: 'purple',
      category: 'results',
      questionAr: 'هيخلّي شعري بنفسجي أو رمادي؟',
      questionEn: 'Will it turn my hair purple or grey?',
      answerAr:
        'مع الوقت المكتوب ومرة أو مرتين في الأسبوع، الهدف إنه يهدّي الأصفر بس. لو سبتيه كتير أو كررتيه كتير، ممكن يسيب لمسة بنفسجي على الشعر الفاتح جداً، وبتقل مع الغسيل.',
      answerEn:
        'Used for the stated time once or twice a week, it is meant to calm yellow only. Leaving it too long or using it too often can leave a violet tint on very light hair, which fades with washing.',
    },
    {
      id: 'first',
      category: 'safety',
      questionAr: 'أجرّبه إزاي أول مرة؟',
      questionEn: 'How should I try it the first time?',
      answerAr: 'جرّبيه على خصلة صغيرة من ورا لمدة 5 دقايق واشطفيها. لو الدرجة عجبتك، وزّعيه على باقي الشعر.',
      answerEn: 'Try it on a small hidden strand for 5 minutes and rinse. If you like the tone, apply it to the rest.',
    },
    {
      id: 'white',
      category: 'results',
      questionAr: 'بيغطّي الشعر الأبيض أو الشيب؟',
      questionEn: 'Does it cover grey or white hair?',
      answerAr: 'لا. مش صبغة ومش بيغطّي. على الشعر الأبيض أو الرمادي بيقلّل الصفار اللي فيه بس.',
      answerEn: 'No. It is not a dye and covers nothing. On white or grey hair it only reduces the yellow cast.',
    },
    {
      id: 'delivery',
      category: 'shipping',
      questionAr: 'التوصيل بياخد قد إيه والشحن بكام؟',
      questionEn: 'How long is delivery and what does shipping cost?',
      answerAr: `من 3 لـ 7 أيام داخل مصر، والدفع عند الاستلام. الشحن ${STANDARD_SHIPPING_COST} جنيه، ومجاني للطلبات من ${FREE_SHIPPING_THRESHOLD} جنيه.`,
      answerEn: `3 to 7 days inside Egypt, paid in cash on delivery. Shipping is ${STANDARD_SHIPPING_COST} EGP, free on orders from ${FREE_SHIPPING_THRESHOLD} EGP.`,
    },
    {
      id: 'returns',
      category: 'shipping',
      questionAr: 'لو عايزة أرجّعه؟',
      questionEn: 'Can I return it?',
      answerAr: 'تقدري ترجّعيه خلال 14 يوم من الاستلام طول ما العبوة مقفولة ومختومة ومش مستخدمة.',
      answerEn: 'Yes, within 14 days of delivery, as long as the jar is unused, unopened and still sealed.',
    },
  ],
};

/** 1, 2 or 3 jars at the live unit price. No made-up discount: the saving is the real free-shipping threshold. */
export function karseellBundles(unitPrice: number): Record<1 | 2 | 3, LandingBundle> {
  const bundle = (units: 1 | 2 | 3, labelAr: string, labelEn: string): LandingBundle => {
    const price = unitPrice * units;
    const shipping = calculateShipping(price);
    const unlocksFreeShipping = shipping === 0 && calculateShipping(price - unitPrice) > 0;
    return {
      units,
      price,
      originalPrice: price,
      shipping,
      labelAr,
      labelEn,
      badgeAr: unlocksFreeShipping ? 'وفّري الشحن' : '',
      badgeEn: unlocksFreeShipping ? 'Skip shipping' : '',
    };
  };

  return {
    1: bundle(1, 'عبوة واحدة', '1 jar'),
    2: bundle(2, 'عبوتين', '2 jars'),
    3: bundle(3, '3 عبوات', '3 jars'),
  };
}

export const KARSEELL_LANDING: LandingPageConfig<typeof KARSEELL_PRODUCT> = {
  product: KARSEELL_PRODUCT,
  path: '/landing/karseell-purple-hair-mask',
  seo: {
    // The locale layout appends the store name.
    title: (isAr) => (isAr ? 'ماسك كارسيل البنفسجي للشعر الأشقر 500 مل' : 'Karseell Purple Mask for Blonde Hair 500ml'),
    description: (isAr, offer) =>
      isAr
        ? `ماسك كارسيل ماكا إيسنس البنفسجي${offerPriceText(offer, isAr)}. يقلّل اصفرار الشعر الأشقر والمسحوب لونه ويرطّبه. الدفع عند الاستلام وتوصيل خلال 3 إلى 7 أيام.`
        : `Karseell Maca Essence purple mask${offerPriceText(offer, isAr)}. Tones down yellow in blonde and bleached hair and moisturises it. Cash on delivery in Egypt, 3 to 7 days.`,
    keywords: (isAr) =>
      isAr
        ? ['ماسك بنفسجي', 'ماسك كارسيل', 'ماسك للشعر الأشقر', 'إزالة اصفرار الشعر', 'كارسيل ماكا', 'ماسك للشعر المسحوب لونه']
        : ['purple hair mask', 'karseell purple mask', 'mask for blonde hair', 'tone brassy hair', 'karseell maca'],
    fallbackImage: `${IMAGES}/model.jpg`,
    imageType: 'image/jpeg',
  },
  schema: { brand: 'Karseell', sku: 'KRSL0006', mpn: 'KRSL0006' },
  breadcrumb: {
    category: { ar: 'العناية بالشعر', en: 'Hair care' },
    schemaLabel: { ar: 'ماسك كارسيل البنفسجي', en: 'Karseell Purple Mask' },
    label: { ar: 'ماسك كارسيل البنفسجي', en: 'Karseell Purple Mask' },
  },
};
