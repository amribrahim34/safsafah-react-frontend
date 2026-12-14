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
  title: { ar: 'من آراء اللي اشتروه من نون', en: 'Some of what Noon buyers said' },
  source: { ar: 'نون', en: 'Noon' },
  note: {
    ar: 'للتوضيح: الماسك بيهدّي الاصفرار، لكنه مش بيفتّح لون الشعر ولا بيحوّله رمادي.',
    en: 'To be clear: the mask calms yellow tones, but it does not lighten hair or turn it grey.',
  },
};

/** The positive written reviews on those two listings. The rating above still counts every rating. */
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
];
