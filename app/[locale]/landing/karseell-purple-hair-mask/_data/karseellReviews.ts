import type { LandingTestimonialsContent } from '@/components/landing/sections/LandingTestimonials';
import type { LandingReview } from '@/components/landing/types';

/**
 * Noon ratings for the purple mask only, read on 14 December 2026 from two listings:
 * Noon Egypt Z432E442D11E9C2337C06Z (5 ratings, all 5 stars) and
 * Noon Saudi ZF154A737B45B02B09239Z (27 ratings, 4.0: 19 of 5, 2 of 3, 1 of 2, 5 of 1).
 *
 * Do not use Noon's bigger Egyptian listing (Z1AF95D4137C987F0332FZ, 80 ratings): it groups the
 * collagen mask with this one, and all its written reviews are about the collagen mask.
 */
export const NOON_RATING = 4.2;
export const NOON_RATING_COUNT = 32;

export const NOON_TESTIMONIALS: LandingTestimonialsContent = {
  eyebrow: { ar: 'للماسك البنفسجي، على نون مصر والسعودية', en: 'For the purple mask, on Noon Egypt and Saudi' },
  title: { ar: 'اللي اشتروه من نون قالوا إيه', en: 'What Noon buyers said' },
  distribution: [
    { stars: 5, percent: 75 },
    { stars: 4, percent: 0 },
    { stars: 3, percent: 6 },
    { stars: 2, percent: 3 },
    { stars: 1, percent: 16 },
  ],
  source: { ar: 'نون', en: 'Noon' },
  note: {
    ar: 'دي كل المراجعات المكتوبة للماسك ده على الصفحتين. للتوضيح: الماسك مش بيفتّح الشعر ولا بيحوّله رمادي، هو بيهدّي الاصفرار بس.',
    en: 'These are all the written reviews for this mask on both listings. To be clear: it does not lighten hair or turn it grey, it only calms yellow.',
  },
};

/** Every written review on those two listings, highest rating first. */
export const NOON_REVIEWS: LandingReview[] = [
  {
    id: 'noon-dalia',
    author: 'Dalia E.',
    cityAr: 'مصر · مترجم',
    cityEn: 'Egypt',
    rating: 5,
    date: 'ديسمبر 2026',
    dateEn: 'Dec 2026',
    titleAr: 'بيفتّح مظهر الأشقر ويرجّع اللمعان',
    titleEn: 'Brightens blonde tones and restores shine',
    commentAr: 'الماسك بينوّر الشعر الأشقر وبيرجّع ملمسه، وبيدّيه لمعان صحي بيخلّي الدرجات المطفية تبان حيوية تاني.',
    commentEn:
      'This mask brightens blonde hair effectively while restoring the texture, and it adds a healthy shine that makes dull tones look vibrant again.',
    verified: true,
  },
  {
    id: 'noon-rehab',
    author: 'رحاب ا.',
    cityAr: 'السعودية',
    cityEn: 'Saudi · translated',
    rating: 5,
    date: 'نوفمبر 2024',
    dateEn: 'Nov 2024',
    titleAr: 'كريم شعر رائع انصح فيه',
    titleEn: 'A great hair cream, I recommend it',
    commentAr: 'ممتاز ريحته جداً جميييل',
    commentEn: 'Excellent, it smells very nice',
    verified: true,
  },
  {
    id: 'noon-colour',
    author: 'Anonymous',
    authorAr: 'مشتري على نون',
    cityAr: 'السعودية',
    cityEn: 'Saudi · translated',
    rating: 1,
    date: 'أبريل 2025',
    dateEn: 'Apr 2025',
    titleAr: 'شعري مصبوغ وما فتح اللون',
    titleEn: 'My hair is dyed and the colour did not get lighter',
    commentAr: 'شعري لم يتغير لون الصبغة لعد استخدام كارسيل هذا المنتج ينعم الشعر ولا يغير من لونه ما اعجبني',
    commentEn:
      'My dye colour did not change after using Karseell. This product softens the hair and does not change its colour. I did not like it.',
    verified: true,
  },
  {
    id: 'noon-grey',
    author: 'Anonymous',
    authorAr: 'مشتري على نون',
    cityAr: 'السعودية · مترجم',
    cityEn: 'Saudi',
    rating: 1,
    date: 'مارس 2025',
    dateEn: 'Mar 2025',
    titleAr: 'أستخدمه إزاي علشان يجيب نتيجة؟',
    titleEn: 'How to apply it to be effective',
    commentAr: 'عايز أسأل أستخدمه إزاي، لأن لما بستخدمه شعري الأشقر مش بيبقى رمادي، مش زي اللي بشوفه في الفيديوهات.',
    commentEn:
      "I want to ask... how to apply it, coz when I'm using it my blond hair doesn't go gray... it doesn't look like what I'm watching in videos...",
    verified: true,
  },
  {
    id: 'noon-noresult',
    author: 'Kitchen with K.',
    cityAr: 'السعودية · مترجم',
    cityEn: 'Saudi',
    rating: 1,
    date: 'أبريل 2024',
    dateEn: 'Apr 2024',
    titleAr: 'مجابش أي نتيجة',
    titleEn: "Didn't give any result",
    commentAr:
      'مش زي الوصف خالص ومش مستاهل الضجة. مفيش نتيجة، ومخلّاش الشعر حتى حريري. البلسم العادي أحسن. المنتج ملوش أي فايدة.',
    commentEn:
      "It was totally not as described. Not worth the hype. No result, it doesn't even make your hair silky. A normal conditioner is better. This product is totally useless.",
    verified: true,
  },
];
