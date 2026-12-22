import type { LandingTestimonialsContent } from '@/components/landing/sections/LandingTestimonials';
import type { Bilingual, LandingReview } from '@/components/landing/types';

/**
 * Read on 22 December 2026 from Noon Egypt's listing of this cream (SKU N51090539A, 454 g). Noon
 * groups the jar sizes, so these ratings cover all of them: 4.4 from 9,537 ratings (73% 5 stars,
 * 11% 4, 5% 3, 2% 2, 9% 1) and 2,115 written reviews.
 *
 * The average and bars count every rating. The written reviews below are a selection of 5-star
 * ones left on the 454 g jar, shortened only where marked (…) and translated where marked. A
 * repeated complaint among the low ones is a jar that looked opened, had no seal or expiry date,
 * or was not genuine; the page says so instead of hiding it.
 *
 * Not our rating: the product's own `rating` stays 0 so no aggregateRating reaches Google.
 */
export const NOON_RATING = 4.4;
export const NOON_RATING_COUNT = 9537;

export const NOON_SOURCE: Bilingual = { ar: 'نون', en: 'Noon' };

export const CERAVE_TESTIMONIALS: LandingTestimonialsContent = {
  eyebrow: { ar: 'تقييمات نون للكريم', en: 'Noon ratings for this cream' },
  title: { ar: 'اللي اشتروه من نون بيقولوا إيه', en: 'What Noon buyers say' },
  source: NOON_SOURCE,
  distribution: [
    { stars: 5, percent: 73 },
    { stars: 4, percent: 11 },
    { stars: 3, percent: 5 },
    { stars: 2, percent: 2 },
    { stars: 1, percent: 9 },
  ],
  note: {
    ar: 'دي تقييمات من نون، مش من عملاء صفصافة، ونون بيجمع فيها كل أحجام العلبة. اخترنا من الآراء المكتوبة الإيجابية، لكن المتوسط والنسب فوق بتحسب كل التقييمات بما فيها المنخفضة. من ضمن المنخفضة شكاوى متكررة إن العلبة وصلت مفتوحة أو من غير ختم أو تاريخ صلاحية، أو مش أصلية. عشان كده بنشتري من الوكيل الرسمي، وافحصي العلبة وقت الاستلام.',
    en: 'These are Noon ratings, not from Safsafah customers, and Noon groups all jar sizes together. We picked from the positive written reviews, but the average and the bars count every rating, low ones included. A repeated complaint in the low ones is a jar that arrived opened, without a seal or expiry date, or not genuine. That is why we buy from the official distributor; check your jar when it arrives.',
  },
};

const AR = 'نون';
const AR_TRANSLATED = 'نون · مترجم';
const EN = 'Noon';
const EN_TRANSLATED = 'Noon · translated from Arabic';

export const CERAVE_REVIEWS: LandingReview[] = [
  {
    id: 'noon-haneen',
    author: 'Haneen A.',
    cityAr: AR,
    cityEn: EN_TRANSLATED,
    rating: 5,
    date: 'أكتوبر 2026',
    dateEn: 'Oct 2026',
    titleAr: 'عجبني',
    titleEn: 'I liked it',
    commentAr: 'تحفه جدا… والكريم ترطيبه جميل جدا مش بيطلع حبوب بستخدمه للجسم',
    commentEn: 'Really great… and the cream moisturises beautifully, it does not break me out. I use it on my body.',
    verified: true,
  },
  {
    id: 'noon-ranya',
    author: 'Ranya T.',
    cityAr: AR,
    cityEn: EN_TRANSLATED,
    rating: 5,
    date: 'ديسمبر 2025',
    dateEn: 'Dec 2025',
    titleAr: 'ترطيبه حلو',
    titleEn: 'Moisturises nicely',
    commentAr: '…هو ممتاز للجو اللي احنا فيه والناس اللي بستخدم مقشرات لكن برضوا لازم حاجه قبله .. والعلبه كبيره تقعد معاكي فتره حلوه',
    commentEn: '…It is excellent for this weather and for people using exfoliants, though you still need something under it. The jar is big and lasts a good while.',
    verified: true,
  },
  {
    id: 'noon-sara',
    author: 'Sara I.',
    cityAr: AR_TRANSLATED,
    cityEn: EN,
    rating: 5,
    date: 'ديسمبر 2021',
    dateEn: 'Dec 2021',
    titleAr: 'من أحسن المرطبات',
    titleEn: 'One of the best moisturizers',
    commentAr: 'من أحسن المرطبات اللي استخدمتها، خصوصاً لبشرتي الحساسة والجافة جداً. بيتمص بسهولة وبيسيب طبقة تحمي البشرة من فقدان الترطيب…',
    commentEn: 'One of the best moisturizers I’ve ever used, specifically for my extremely sensitive & dry skin, it absorbs very easily, but still leaves you’re skin with a barrier to protect it from losing hydration…',
    verified: true,
  },
  {
    id: 'noon-anon-tret',
    author: 'Anonymous',
    authorAr: 'مشتري على نون',
    cityAr: AR_TRANSLATED,
    cityEn: EN,
    rating: 5,
    date: 'يوليو 2026',
    dateEn: 'Jul 2026',
    titleAr: 'حلو وأصلي',
    titleEn: 'Soo nice and original',
    commentAr: 'أول مرة أطلبه، وحلو لوشي الدهني لأني بستخدم تريتينوين، وبيساعد حاجز البشرة.',
    commentEn: 'This is my first time ordering this product but it’s nice for my oily face because I’m using tretinoin, it helps with skin Barrier',
    verified: true,
  },
  {
    id: 'noon-romelyn',
    author: 'Romelyn V.',
    cityAr: AR_TRANSLATED,
    cityEn: EN,
    rating: 5,
    date: 'يوليو 2024',
    dateEn: 'Jul 2024',
    titleAr: 'المفضل عندي دايماً',
    titleEn: 'My fav all the time',
    commentAr: 'اشتريته 3 مرات وبحبه، ناعم جداً ويستاهل…',
    commentEn: 'I already bought this product 3 times and I love it, it’s so soft and it’s worth it to buy…',
    verified: true,
  },
  {
    id: 'noon-anon-ar',
    author: 'Anonymous',
    authorAr: 'مشتري على نون',
    cityAr: AR,
    cityEn: EN_TRANSLATED,
    rating: 5,
    date: 'يوليو 2023',
    dateEn: 'Jul 2023',
    titleAr: 'الترطيب',
    titleEn: 'The hydration',
    commentAr: '…من افخم المرطبات… من جد يرطب من قلب عن تجربه وماراح تندمون اذا اخذتو منه…',
    commentEn: '…One of the most luxurious moisturisers… it really moisturises deeply, speaking from experience, and you will not regret getting it…',
    verified: true,
  },
];
