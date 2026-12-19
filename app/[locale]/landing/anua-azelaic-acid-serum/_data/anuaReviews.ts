import type { LandingTestimonialsContent } from '@/components/landing/sections/LandingTestimonials';
import type { Bilingual, LandingReview } from '@/components/landing/types';

/**
 * Ratings read on 20 December 2026 from two listings of this serum (30 ml, 10% azelaic acid):
 *
 * - Noon Egypt N70147102V: 4.4 from 619 ratings (75% 5 stars, 9% 4, 3% 3, 2% 2, 11% 1).
 * - Amazon.eg B0DG1DQ2S7: 4.5 from 8,654 ratings. Amazon pools ratings from several of its
 *   stores, so the count is not Egypt only.
 *
 * The averages and bars count every rating. The written reviews below are a selection of the
 * positive ones (4 and 5 stars), each shortened only where marked and translated where marked.
 * The low ratings are real and many of them are about counterfeit bottles from other sellers,
 * which Noon's own review summary mentions; the page says so instead of hiding them.
 *
 * Not our rating: the product's own `rating` stays 0 so no aggregateRating reaches Google.
 */
export const NOON_RATING = 4.4;
export const NOON_RATING_COUNT = 619;

export const NOON_SOURCE: Bilingual = { ar: 'نون', en: 'Noon' };
const AMAZON: Bilingual = { ar: 'أمازون', en: 'Amazon' };

export const ANUA_TESTIMONIALS: LandingTestimonialsContent = {
  eyebrow: { ar: 'تقييمات حقيقية للسيروم', en: 'Real ratings for this serum' },
  title: { ar: 'اللي اشتروه بيقولوا إيه', en: 'What buyers say' },
  source: NOON_SOURCE,
  bannerSource: { ar: 'نون وأمازون', en: 'Noon and Amazon' },
  distribution: [
    { stars: 5, percent: 75 },
    { stars: 4, percent: 9 },
    { stars: 3, percent: 3 },
    { stars: 2, percent: 2 },
    { stars: 1, percent: 11 },
  ],
  alsoRated: [{ source: { ar: 'أمازون مصر', en: 'Amazon.eg' }, rating: 4.5, count: 8654 }],
  note: {
    ar: 'اخترنا من التقييمات المكتوبة الإيجابية، لكن المتوسط والنسب فوق بتحسب كل التقييمات بما فيها المنخفضة. بعض التقييمات المنخفضة على نون من ناس قالوا إنهم استلموا نسخة مقلدة من بائعين تانيين، وعشان كده بنشتري من الوكيل الرسمي بس. الآراء مترجمة من الإنجليزي أو الإسباني.',
    en: 'We picked from the positive written reviews, but the average and the bars count every rating, low ones included. Some of the low ratings on Noon are from people who say they received a counterfeit bottle from other sellers, which is why we only buy from the official distributor.',
  },
};

export const ANUA_REVIEWS: LandingReview[] = [
  {
    id: 'noon-amina',
    author: 'Amina M.',
    cityAr: 'نون مصر · مترجم',
    cityEn: 'Noon Egypt',
    rating: 5,
    date: 'أبريل 2026',
    dateEn: 'Apr 2026',
    titleAr: 'رائع',
    titleEn: 'Awesome',
    commentAr: 'بنصح بيه 100%. هدّى الحبوب والآثار الحمرا بعد ٣ أسابيع بس من الاستخدام، وخفّف البقع الحمرا والغامقة. حلو لبشرتي الدهنية.',
    commentEn: 'It just like waoooooo… it’s 100% recommend …it calm down my acne and red marks just after three weeks using….it fade red and black spots …good for my oily skin',
    verified: true,
  },
  {
    id: 'noon-gentle',
    author: 'Anonymous',
    authorAr: 'مشتري على نون',
    cityAr: 'نون مصر · مترجم',
    cityEn: 'Noon Egypt',
    rating: 5,
    date: 'أكتوبر 2026',
    dateEn: 'Oct 2026',
    titleAr: 'سيروم مهدّي لطيف وفعّال',
    titleEn: 'Gentle and effective soothing serum',
    commentAr: 'السيروم ده جوهرة في العناية الكورية، لطيف على البشرة وبيهدّي الاحمرار فعلاً. بيتمتص بسرعة وبيسيب ملمس ناعم.',
    commentEn:
      'This serum stands out as a gem in Korean skincare, providing a gentle touch on the skin while effectively calming redness. The formula absorbs quickly and leaves a smooth finish.',
    verified: true,
  },
  {
    id: 'noon-fourth',
    author: 'Anonymous',
    authorAr: 'مشتري على نون',
    cityAr: 'نون مصر · مترجم',
    cityEn: 'Noon Egypt',
    rating: 5,
    date: 'ديسمبر 2026',
    dateEn: 'Dec 2026',
    titleAr: 'رابع مرة أشتريه',
    titleEn: 'My 4th purchase',
    commentAr: 'أظن دي رابع مرة أشتريه، بيساعد حاجز بشرتي. راضية جداً.',
    commentEn: 'I think this my 4th time I purchased, it helps my skin barrier. Very satisfied',
    verified: true,
  },
  {
    id: 'noon-redness',
    author: 'Anonymous',
    authorAr: 'مشتري على نون',
    cityAr: 'نون مصر · مترجم',
    cityEn: 'Noon Egypt',
    rating: 4,
    date: 'مارس 2026',
    dateEn: 'Mar 2026',
    titleAr: 'أنوا براند كويس',
    titleEn: 'Anua is a good brand',
    commentAr: 'بحب سيرومات أنوا بس ده مش أحسنهم. لكنه بيعالج الاحمرار، فلو ده اللي يهمك فهو منتج كويس.',
    commentEn: 'I live anua serums but this particular one is not its best. It tackles the redness though, so if that’s your concern, it’s a good product',
    verified: true,
  },
  {
    id: 'amazon-katy',
    author: 'Katy',
    cityAr: 'أمازون إسبانيا · مترجم',
    cityEn: 'Amazon Spain · translated',
    rating: 5,
    date: 'ديسمبر 2026',
    dateEn: 'Dec 2026',
    titleAr: 'ممتاز',
    titleEn: 'Perfecto',
    commentAr: 'تحفة! ده تالت إزازة ليّا وهكمّل عليه. بنصح بيه 100%.',
    commentEn: 'It’s top! I’m on my third bottle and will keep using it. I recommend it 100%.',
    verified: true,
    source: AMAZON,
  },
];
