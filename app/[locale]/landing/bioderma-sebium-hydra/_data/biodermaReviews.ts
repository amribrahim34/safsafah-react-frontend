import type { LandingTestimonialsContent } from '@/components/landing/sections/LandingTestimonials';
import type { Bilingual, LandingReview } from '@/components/landing/types';

/**
 * Read on 22 December 2026 from Noon's listing of this cream (40 ml, SKU N15570461A): 4.1 from
 * 2,138 ratings (68% 5 stars, 8% 4, 5% 3, 4% 2, 15% 1) and 487 written reviews.
 *
 * The average and bars count every rating. The written reviews below are a selection of the
 * 5-star ones, shortened only where marked (…) and translated where marked. Repeated complaints:
 * a tube that was not genuine or a different product, a small tube for the price, and some
 * buyers finding it greasy or breaking out. The page says so instead of hiding it.
 *
 * Not our rating: the product's own `rating` stays 0 so no aggregateRating reaches Google.
 */
export const NOON_RATING = 4.1;
export const NOON_RATING_COUNT = 2138;

export const NOON_SOURCE: Bilingual = { ar: 'نون', en: 'Noon' };

export const BIODERMA_TESTIMONIALS: LandingTestimonialsContent = {
  eyebrow: { ar: 'تقييمات نون للكريم', en: 'Noon ratings for this cream' },
  title: { ar: 'اللي اشتروه من نون بيقولوا إيه', en: 'What Noon buyers say' },
  source: NOON_SOURCE,
  distribution: [
    { stars: 5, percent: 68 },
    { stars: 4, percent: 8 },
    { stars: 3, percent: 5 },
    { stars: 2, percent: 4 },
    { stars: 1, percent: 15 },
  ],
  note: { ar: 'دي تقييمات من نون، مش من عملاء صفصافة. اخترنا من الآراء المكتوبة الإيجابية، لكن المتوسط والنسب فوق بتحسب كل التقييمات بما فيها المنخفضة. أكتر الشكاوى: عبوة مش أصلية أو منتج مختلف وصلهم، وصغر الحجم مقارنة بالسعر، وناس حسّوه دهني أو طلّع لهم حبوب. وإحنا بنشتري من الوكيل الرسمي بس.', en: 'These are Noon ratings, not from Safsafah customers. We picked from the positive written reviews, but the average and the bars count every rating, low ones included. The most common complaints: a tube that was not genuine or a different product arriving, a small size for the price, and some finding it greasy or breaking out. We only buy from the official distributor.' },
};

const AR = 'نون';
const AR_TRANSLATED = 'نون · مترجم';
const EN = 'Noon';
const EN_TRANSLATED = 'Noon · translated from Arabic';

export const BIODERMA_REVIEWS: LandingReview[] = [
  {
    id: 'noon-munera',
    author: 'Munera I.',
    cityAr: AR,
    cityEn: EN_TRANSLATED,
    rating: 5,
    date: 'أبريل 2025',
    dateEn: 'Apr 2025',
    titleAr: 'لو بشرتك حساسة أو محتاجة ترطيب قوي خديه',
    titleEn: 'If your skin is sensitive or needs strong hydration, get it',
    commentAr: '…كنت استخدم ديفرين وذي المقشرات وسببت لي حكة وشوي حساسية… فاشتريت هذا وتفاجات من حلاوة ترطيبه وحتى مكتوب عليه انه مناسب لمرحلة بعد العلاج بالكريمات فالحمد لله على النتيجة',
    commentEn: '…I was using Differin and exfoliants, which gave me itching and some sensitivity… so I bought this and was surprised how well it moisturises. It even says it suits the phase after treatment creams, so thank God for the result.',
    verified: true,
  },
  {
    id: 'noon-noreen',
    author: 'Noreen E.',
    cityAr: AR_TRANSLATED,
    cityEn: EN,
    rating: 5,
    date: 'نوفمبر 2026',
    dateEn: 'Nov 2026',
    titleAr: 'ممتاز مع علاجات الحبوب',
    titleEn: 'Perfect for use with acne treatments',
    commentAr: 'كمية صغيرة بتكفي من غير ما تطلع حبوب، وده بيخليه اختيار ممتاز مع علاجات زي أكرتين أو أزاديرم لأنه بيحافظ على البشرة مغذية وهادية.',
    commentEn: 'A small amount is enough to avoid breakouts, making this an ideal choice when using treatments like Acretin or Azaderm as it keeps the skin nourished and soothed.',
    verified: true,
  },
  {
    id: 'noon-amal',
    author: 'امل ا.',
    cityAr: AR,
    cityEn: EN_TRANSLATED,
    rating: 5,
    date: 'ديسمبر 2026',
    dateEn: 'Dec 2026',
    titleAr: 'مرطب ممتاز للبشرة الحساسة',
    titleEn: 'An excellent moisturiser for sensitive skin',
    commentAr: 'يقلل هذا الكريم الاحمرار ويهدئ التهيج بفعالية، كما أنه لا يسد المسام ويوفر ترطيباً طوال اليوم. ملمس البشرة ناعم وغير دهني، وهو مناسب جداً للاستخدام تحت المكياج.',
    commentEn: 'This cream reduces redness and calms irritation well, does not clog pores and hydrates all day. Skin feels soft and not greasy, and it sits very well under makeup.',
    verified: true,
  },
  {
    id: 'noon-shaimaa',
    author: 'شيماء ا.',
    cityAr: AR,
    cityEn: EN_TRANSLATED,
    rating: 5,
    date: 'يناير 2024',
    dateEn: 'Jan 2024',
    titleAr: 'أنا بشرتي دهنية',
    titleEn: 'My skin is oily',
    commentAr: '…جربت جميع المرطبات كلها تطلع لي حبوب تحت الجلد لاكن مافي اي مرطب ناسبني غير بيوديرما رهيب ولا طلع لي حبوب تحت الجلد نقطه منه تكفي الوجه…',
    commentEn: '…every moisturiser I tried gave me bumps under the skin, and none suited me except Bioderma. Great, no bumps, and a drop covers the face…',
    verified: true,
  },
  {
    id: 'noon-alwan',
    author: 'علوان ا.',
    cityAr: AR,
    cityEn: EN_TRANSLATED,
    rating: 5,
    date: 'ديسمبر 2024',
    dateEn: 'Dec 2024',
    titleAr: 'لأصحاب البشرة الدهنية',
    titleEn: 'For oily skin',
    commentAr: 'جميل جداً مرطب للبشرة الدهنية انصحكم فيه',
    commentEn: 'Very nice moisturiser for oily skin, I recommend it.',
    verified: true,
  },
  {
    id: 'noon-fatma',
    author: 'فاطمة ن.',
    cityAr: AR,
    cityEn: EN_TRANSLATED,
    rating: 5,
    date: 'أكتوبر 2025',
    dateEn: 'Oct 2025',
    titleAr: 'جميل',
    titleEn: 'Nice',
    commentAr: 'حلو اوي كمرطب وملمسه عالبشرة ناعم وبيدي نضارة بس مشكلته عبوته صغيرة اوي مقارنة بسعره وبيخلص بسرعة',
    commentEn: 'Very good as a moisturiser, soft on the skin and gives a glow. The catch is that the tube is very small for the price and runs out fast.',
    verified: true,
  },
];
