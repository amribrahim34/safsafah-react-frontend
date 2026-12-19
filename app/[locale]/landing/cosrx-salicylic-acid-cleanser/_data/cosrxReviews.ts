import type { LandingTestimonialsContent } from '@/components/landing/sections/LandingTestimonials';
import type { Bilingual, LandingReview } from '@/components/landing/types';

/**
 * Ratings read on 20 December 2026 from two listings of this cleanser (150 ml):
 *
 * - Noon Egypt N33352458A: 4.4 from 1,626 ratings (73% 5 stars, 13% 4, 5% 3, 2% 2, 7% 1).
 *   A second Noon listing (N28804290A, 4.3 from 612) is left out so no rating counts twice.
 * - Amazon.eg B06XHLGL6N: 4.6 from 2,323 ratings. Amazon pools ratings from several of its
 *   stores, so the count is not Egypt only.
 *
 * The averages and bars count every rating. The written reviews below are a selection of the
 * positive ones (4 and 5 stars), word for word except where marked as shortened or translated.
 * Not our rating: the product's own `rating` stays 0 so no aggregateRating reaches Google.
 */
export const NOON_RATING = 4.4;
export const NOON_RATING_COUNT = 1626;

export const NOON_SOURCE: Bilingual = { ar: 'نون', en: 'Noon' };
const AMAZON_EG: Bilingual = { ar: 'أمازون مصر', en: 'Amazon.eg' };

export const COSRX_TESTIMONIALS: LandingTestimonialsContent = {
  eyebrow: { ar: 'تقييمات حقيقية للغسول', en: 'Real ratings for this cleanser' },
  title: { ar: 'اللي اشتروه بيقولوا إيه', en: 'What buyers say' },
  source: NOON_SOURCE,
  bannerSource: { ar: 'نون وأمازون', en: 'Noon and Amazon' },
  distribution: [
    { stars: 5, percent: 73 },
    { stars: 4, percent: 13 },
    { stars: 3, percent: 5 },
    { stars: 2, percent: 2 },
    { stars: 1, percent: 7 },
  ],
  alsoRated: [{ source: AMAZON_EG, rating: 4.6, count: 2323 }],
  note: {
    ar: 'اخترنا من التقييمات المكتوبة الإيجابية، لكن المتوسط والنسب فوق بتحسب كل التقييمات بما فيها المنخفضة. وفي ناس بتلاقيه ناشف أو مشدّ على بشرتها، علشان كده ابدئي بمرة في اليوم وحطي مرطب بعده. الآراء الإنجليزية مترجمة.',
    en: 'We picked from the positive written reviews, but the average and the bars count every rating, low ones included. Some people find it drying or tight, so start with once a day and follow with a moisturiser. Arabic reviews are translated.',
  },
};

export const COSRX_REVIEWS: LandingReview[] = [
  {
    id: 'noon-four-months',
    author: 'Anonymous',
    authorAr: 'مشترية على نون',
    cityAr: 'نون مصر',
    cityEn: 'Noon Egypt · translated',
    rating: 5,
    date: 'يوليو 2026',
    dateEn: 'Jul 2026',
    titleAr: 'جميل جميل جميل',
    titleEn: 'Lovely, lovely, lovely',
    commentAr:
      'إذا بشرتك حساسة، دهنية، ومعرضة للحبوب، وعندك حبوب تحت الجلد، أنصحك تجربيه. استخدمته لمدة 4 أشهر، وكان عندي حبوب تحت الجلد بشكل مزعج، والحمد لله اختفت بشكل كبير. عن تجربتي الشخصية فرق معي كثير.',
    commentEn:
      'If your skin is sensitive, oily and breakout-prone, with pimples under the skin, I recommend trying it. I used it for 4 months and had annoying pimples under the skin; thank God they mostly disappeared. In my personal experience it made a big difference.',
    verified: true,
  },
  {
    id: 'noon-oily',
    author: 'Anonymous',
    authorAr: 'مشتري على نون',
    cityAr: 'نون مصر · مقتطف',
    cityEn: 'Noon Egypt · translated, shortened',
    rating: 4,
    date: 'فبراير 2025',
    dateEn: 'Feb 2025',
    titleAr: 'رائع للبشرة الدهنية',
    titleEn: 'Great for oily skin',
    commentAr: 'يجنن للي بشرتهم دهنية. لي فتره استخدمه وبانت نتايجة من اول استخدام، خفف الحبوب اللي ف وجهي بشكل ملحوظ',
    commentEn:
      'Amazing for oily skin. I have used it for a while and the results showed from the first use; it clearly reduced the pimples on my face.',
    verified: true,
  },
  {
    id: 'noon-camilla',
    author: 'Camilla R.',
    cityAr: 'نون مصر · مترجم',
    cityEn: 'Noon Egypt',
    rating: 5,
    date: 'مارس 2026',
    dateEn: 'Mar 2026',
    titleAr: 'أحسن غسول بحمض الساليسيليك',
    titleEn: 'Best Salicylic Acid Cleanser',
    commentAr: 'لازم تعرفي إنك مش هتندمي إنك اشتريتيه. أصلي ومناسب جداً للبشرة المعرضة للحبوب.',
    commentEn: 'You should know you will never regret buying this product it’s original and perfect for your acne prone skin',
    verified: true,
  },
  {
    id: 'noon-years',
    author: 'Anonymous',
    authorAr: 'مشتري على نون',
    cityAr: 'نون مصر · مترجم',
    cityEn: 'Noon Egypt',
    rating: 5,
    date: 'مارس 2025',
    dateEn: 'Mar 2025',
    titleAr: 'غسول ممتاز',
    titleEn: 'Excellent cleanser',
    commentAr: 'بستخدمه من سنين كتير وفضل المفضل عندي.',
    commentEn: 'I’ve been using this for so many years and it’s still my fav',
    verified: true,
  },
  {
    id: 'amazon-miraa',
    author: 'Miraa',
    cityAr: 'أمازون مصر · مترجم',
    cityEn: 'Amazon.eg',
    rating: 5,
    date: 'فبراير 2026',
    dateEn: 'Feb 2026',
    titleAr: 'منتج ممتاز',
    titleEn: 'Great product',
    commentAr: 'غسول وش أصلي وكويس جداً. بعمل بيه التنظيف المزدوج وكويس جداً.',
    commentEn: 'Original and very good facial wash. I double cleanse and it’s very good',
    verified: true,
    source: AMAZON_EG,
  },
];
