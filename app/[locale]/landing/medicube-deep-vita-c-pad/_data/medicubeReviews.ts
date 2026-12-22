import type { LandingTestimonialsContent } from '@/components/landing/sections/LandingTestimonials';
import type { Bilingual, LandingReview } from '@/components/landing/types';

/**
 * Read on 22 December 2026 from Noon's listing of this pad (70 pads, SKU ZB3CA08AFEB59005F12BCZ),
 * whose ratings are shared by Noon's country stores: 4.6 from 166 ratings (85% 5 stars, 5% 4,
 * 4% 3, 1% 2, 5% 1) and 15 written reviews.
 *
 * The average and bars count every rating. The written reviews below are a selection of the
 * 5-star ones, shortened only where marked (…) and translated where marked. Three of the 15 are
 * 1-star and say the jar was not genuine; the page says so instead of hiding it.
 *
 * Not our rating: the product's own `rating` stays 0 so no aggregateRating reaches Google.
 */
export const NOON_RATING = 4.6;
export const NOON_RATING_COUNT = 166;

export const NOON_SOURCE: Bilingual = { ar: 'نون', en: 'Noon' };

export const MEDICUBE_TESTIMONIALS: LandingTestimonialsContent = {
  eyebrow: { ar: 'تقييمات نون للمسحات', en: 'Noon ratings for these pads' },
  title: { ar: 'اللي اشتروه من نون بيقولوا إيه', en: 'What Noon buyers say' },
  source: NOON_SOURCE,
  distribution: [
    { stars: 5, percent: 85 },
    { stars: 4, percent: 5 },
    { stars: 3, percent: 4 },
    { stars: 2, percent: 1 },
    { stars: 1, percent: 5 },
  ],
  note: {
    ar: 'دي تقييمات من نون، مش من عملاء صفصافة. اخترنا من الآراء المكتوبة الإيجابية، لكن المتوسط والنسب فوق بتحسب كل التقييمات بما فيها المنخفضة. من ضمن المنخفضة ناس قالوا إن العبوة اللي وصلتهم مش أصلية، وعشان كده بنشتري من الوكيل الرسمي بس.',
    en: 'These are Noon ratings, not from Safsafah customers. We picked from the positive written reviews, but the average and the bars count every rating, low ones included. Some of the low ones say the jar they received was not genuine, which is why we only buy from the official distributor.',
  },
};

const AR = 'نون';
const AR_TRANSLATED = 'نون · مترجم';
const EN = 'Noon';
const EN_TRANSLATED = 'Noon · translated from Arabic';

export const MEDICUBE_REVIEWS: LandingReview[] = [
  {
    id: 'noon-noor',
    author: 'Noor A.',
    cityAr: AR,
    cityEn: EN_TRANSLATED,
    rating: 5,
    date: 'أبريل 2026',
    dateEn: 'Apr 2026',
    titleAr: 'المنتج أصلي',
    titleEn: 'Original product',
    commentAr: 'جميل جدا و يفتح التصبغات مع الاستمرار  لاحظت نتيجة من اول اسبوع',
    commentEn: 'Very nice, and it lightens pigmentation with continued use. I noticed a result from the first week.',
    verified: true,
  },
  {
    id: 'noon-stephanie',
    author: 'Stephanie Jane G.',
    cityAr: AR_TRANSLATED,
    cityEn: EN,
    rating: 5,
    date: 'يوليو 2026',
    dateEn: 'Jul 2026',
    titleAr: 'أصلي ١٠٠٪',
    titleEn: 'Legit 💯 💯 💯',
    commentAr: 'اشتريته في العرض. حلو. متحمسة أجربه… تحديث: حلو جداً، بعد أسبوع البقعة الغامقة بقت أقل احمراراً.',
    commentEn: 'Got it in sale. Nice. Cant wait to try… UPDATEEEEE. ITSSS SO GOOD. after a week I see my dark spot less red',
    verified: true,
  },
  {
    id: 'noon-lina',
    author: 'لينا ه.',
    cityAr: AR,
    cityEn: EN_TRANSLATED,
    rating: 5,
    date: 'يوليو 2026',
    dateEn: 'Jul 2026',
    titleAr: 'تجربتي',
    titleEn: 'My experience',
    commentAr: 'الصراحه جميله واصليه ويرطب من قلببببب خذوه وانتو مغمضين وحجمه يعتبر كبير…',
    commentEn: 'Honestly it is lovely and genuine, and it really moisturises. Buy it without a second thought, and the size is fairly big…',
    verified: true,
  },
  {
    id: 'noon-demiana',
    author: 'Demiana R.',
    cityAr: AR_TRANSLATED,
    cityEn: EN,
    rating: 5,
    date: 'مارس 2026',
    dateEn: 'Mar 2026',
    titleAr: 'حبيته',
    titleEn: 'Love it!',
    commentAr: '…بحب مسحات التونر، أسهل وأريح في الاستخدام. وبتديني جرعة فيتامين سي اللي بشرتي محتاجاها. في المجمل تركيبة حلوة جداً. أنصح بيه بشدة.',
    commentEn: '…I love the toner pads. Much easier and convenient to use. Thirdly, this gives me my dose of Vitamin C that I need for my skin. All in all, such a good combo. Highly recommended.',
    verified: true,
  },
  {
    id: 'noon-anon-glow',
    author: 'Anonymous',
    authorAr: 'مشتري على نون',
    cityAr: AR_TRANSLATED,
    cityEn: EN,
    rating: 5,
    date: 'مايو 2026',
    dateEn: 'May 2026',
    titleAr: 'شكله أصلي',
    titleEn: 'I think it’s Authentic',
    commentAr: 'كنت شاكك فيه بس شكله الأصلي وهو فعلاً حلو جداً! بيديني الإشراقة…',
    commentEn: 'I actually have been suspicious about it but it seems to be the original and it’s actually great!! Giving me the glowing look…',
    verified: true,
  },
  {
    id: 'noon-anon-ar',
    author: 'Anonymous',
    authorAr: 'مشتري على نون',
    cityAr: AR,
    cityEn: EN_TRANSLATED,
    rating: 5,
    date: 'ديسمبر 2025',
    dateEn: 'Dec 2025',
    titleAr: 'اصلي يجنن',
    titleEn: 'Genuine and amazing',
    commentAr: 'راح يكون روتيني اليومي شكراً',
    commentEn: 'This is going to be my daily routine, thank you.',
    verified: true,
  },
];
