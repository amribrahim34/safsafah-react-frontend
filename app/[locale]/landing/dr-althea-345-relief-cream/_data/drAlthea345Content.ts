import type { LandingTestimonialsContent } from '@/components/landing/sections/LandingTestimonials';
import type { LandingClosingContent } from '@/components/landing/types';
import type { LandingComparisonContent } from '@/components/landing/sections/LandingComparison';

/** Copy for this landing page's shared sections. Imported by the server page only. */
export const DR_ALTHEA_345_COMPARISON: LandingComparisonContent = {
  eyebrow: { ar: 'مقارنة الأداء والتركيبة', en: 'Direct Formula Comparison' },
  title: {
    ar: 'كريم دكتور ألثيا 345 ريليف مقابل الكريمات المرطبة التقليدية',
    en: 'Dr. Althea 345 Relief Cream vs. Ordinary Heavy Creams',
  },
  featureHeader: { ar: 'الميزة / معيار الاختيار', en: 'Feature / Criterion' },
  ourLabel: { ar: 'دكتور ألثيا 345 ريليف', en: 'Dr. Althea 345' },
  otherLabel: { ar: 'الكريمات التقليدية', en: 'Ordinary Creams' },
  rows: [
    {
      featureAr: 'تركيبة 3-4-5 الرسمية (آثار الحبوب + تغذية + تهدئة)',
      featureEn: 'Official 3-4-5 System (Blemish + Nourish + Soothe)',
      detailAr:
        'يجمع بين الريسفيراترول والنياسيناميد والسيراميد NP والـ PDRN ومياه السنتيلا وشجرة الشاي',
      detailEn: 'Combines Resveratrol, Niacinamide, Ceramide NP, PDRN & Tea Tree/Centella Waters',
      ours: true,
      others: false,
    },
    {
      featureAr: 'مختبر سريرياً كمنتج لا يسد المسام (Non-Comedogenic)',
      featureEn: 'Clinically Tested Non-Comedogenic for Acne-Prone Skin',
      detailAr: 'معتمد من معهد العلوم الجلدية الكوري بدون أي زيوت مضافة',
      detailEn: 'Tested at Korea Institute of Dermatological Sciences with zero added oils',
      ours: true,
      others: false,
    },
    {
      featureAr: 'خالٍ من الزيوت العطرية والعطور الصناعية',
      featureEn: 'Free from Essential Oils & Artificial Fragrance',
      detailAr: 'مختبر للتحسس على البشرة الحساسة والمتهيجة',
      detailEn: 'Irritation-tested for sensitive, redness-prone skin',
      ours: true,
      others: false,
    },
    {
      featureAr: 'متوافق مع طريقة الساندويتش للريتينول والأحماض',
      featureEn: 'Compatible with the Retinoid Sandwich Method',
      detailAr: 'يحمي الحاجز قبل وبعد العلاجات القوية دون تكتل أو ثقل',
      detailEn: 'Cushions skin before & seals moisture after strong actives',
      ours: true,
      others: false,
    },
    {
      featureAr: 'قوام خفيف غير لزج سريع الامتصاص صباحاً ومساءً',
      featureEn: 'Lightweight Non-Sticky Finish AM & PM',
      detailAr: 'ينساب بسلاسة تحت واقي الشمس والمكياج بدون لمعان دهني',
      detailEn: 'Layers smoothly under sunscreen & makeup without greasiness',
      ours: true,
      others: false,
    },
  ],
};

export const DR_ALTHEA_345_CLOSING: LandingClosingContent = {
  faq: {
    eyebrow: { ar: 'الأسئلة الشائعة', en: 'Frequently Asked Questions' },
    title: {
      ar: 'كل ما تحتاجين معرفته عن كريم دكتور ألثيا 345 ريليف',
      en: 'Everything You Need to Know About Dr. Althea 345 Relief Cream',
    },
    openFirst: true,
  },
  order: {
    unitLabel: {
      ar: 'دكتور ألثيا كريم 345 ريليف 50 مل',
      en: 'Dr. Althea 345 Relief Cream 50ml unit',
    },
    subtitle: {
      ar: 'املئي البيانات التالية وسنقوم بتوصيل طلبك حتى باب منزلك خلال 3 إلى 7 أيام.',
      en: 'Fill in your details; our courier delivers right to your door within 3 to 7 days.',
    },
  },
  similar: {
    badge: { ar: 'أكملي روتينك الكوري', en: 'Complete Your K-Beauty Routine' },
    title: { ar: 'منتجات عناية بالبشرة قد تعجبك أيضاً', en: 'More Skincare Favorites You May Love' },
    subtitle: {
      ar: 'منتجات أصلية 100٪ مختارة بعناية من صفصافة لتهدئة وترميم بشرتك',
      en: '100% authentic skincare curated by Safsafah for healthy, calm skin',
    },
  },
  sticky: {
    shortName: { ar: 'دكتور ألثيا 345 ريليف 50 مل', en: 'Dr. Althea 345 Relief 50ml' },
    fallbackImage: '/products/dr-althea-345/main.jpg',
    imageFit: 'contain',
    maximumFractionDigits: 1,
    highlightCta: true,
    alwaysVisible: true,
  },
};

export const DR_ALTHEA_345_TESTIMONIALS: LandingTestimonialsContent = {
  eyebrow: { ar: 'المراجعات والتقييمات · نون مصر', en: 'Reviews · Noon Egypt' },
  source: { ar: 'نون مصر', en: 'Noon Egypt' },
  title: {
    ar: 'تجارب المستخدمين مع كريم دكتور ألثيا 345 ريليف',
    en: 'What Verified Buyers Say About Dr. Althea 345',
  },
  distribution: [
    { stars: 5, percent: 80 },
    { stars: 4, percent: 9 },
    { stars: 3, percent: 4 },
    { stars: 2, percent: 1 },
    { stars: 1, percent: 6 },
  ],
};
