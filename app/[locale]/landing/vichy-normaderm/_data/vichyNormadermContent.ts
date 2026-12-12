import type { LandingTestimonialsContent } from '@/components/landing/sections/LandingTestimonials';
import type { LandingClosingContent } from '@/components/landing/types';
import type { LandingComparisonContent } from '@/components/landing/sections/LandingComparison';

/** Copy for this landing page's shared sections. Imported by the server page only. */
export const VICHY_NORMADERM_COMPARISON: LandingComparisonContent = {
  eyebrow: { ar: 'مقارنة الشفافية والنتائج', en: 'Direct Comparison' },
  title: {
    ar: 'فيشي نورماديرم فيتوسوليوشن مقابل الغسولات التجارية العادية',
    en: 'Vichy Normaderm vs. Ordinary Facial Cleansers',
  },
  featureHeader: { ar: 'الميزة / المعيار', en: 'Feature / Criterion' },
  ourLabel: { ar: 'فيشي نورماديرم 200مل', en: 'Vichy Normaderm 200ml' },
  otherLabel: { ar: 'الغسولات التجارية العادية', en: 'Ordinary Cleansers' },
  rows: [
    {
      featureAr: 'قاعدة تنظيف نباتية خالية من السلفات والصابون والكحول',
      featureEn: 'Vegetal Cleansing Base (Sulfate-, Soap- & Alcohol-Free)',
      ours: true,
      others: false,
      detailAr: 'ينقي بعمق دون تجريد البشرة الحساسة من حاجزها الواقي',
      detailEn: 'Deeply purifies without stripping or irritating sensitive skin',
    },
    {
      featureAr: 'درجة حموضة فسيولوجية مضبوطة (pH 5.5)',
      featureEn: 'Skin-Friendly Physiological pH 5.5',
      ours: true,
      others: false,
      detailAr: 'يحترم التوازن الحمضي للبشرة ويمنع الإحساس بالشد بعد الغسل',
      detailEn: 'Respects natural skin pH to prevent post-wash tightness',
    },
    {
      featureAr: 'معادن الزنك والنحاس (Zinc & Copper Gluconate)',
      featureEn: 'Dual Mineral Complex (Zinc & Copper)',
      ours: true,
      others: false,
      detailAr: 'ينظم إفراز الزهم ويمنح تأثيراً مطفياً يقلل اللمعان طوال اليوم',
      detailEn: 'Regulates sebum, mattifies immediately, and reduces shine all day',
    },
    {
      featureAr: 'مستخلص البروبيوتيك (Bifidus Probiotic)',
      featureEn: 'Bifidus Probiotic Barrier Defense',
      ours: true,
      others: false,
      detailAr: 'يقوي حاجز البشرة ويدعم الميكروبيوم ضد العوامل الخارجية',
      detailEn: 'Reinforces the skin barrier against daily external stressors',
    },
    {
      featureAr: 'نتائج موثقة سريرياً (91٪ إزالة تلوث · 94٪ تقليل دهون)',
      featureEn: 'Clinically Tested (91% Pollution Removal · 94% Less Sebum)',
      ours: true,
      others: false,
      detailAr: 'تم اختباره تحت إشراف أطباء الجلدية على 50 امرأة لمدة 4 أسابيع',
      detailEn: 'Dermatologist-tested efficacy from 1st wash through 4 weeks',
    },
  ],
};

export const VICHY_NORMADERM_CLOSING: LandingClosingContent = {
  faq: {
    eyebrow: { ar: 'الأسئلة الشائعة والمعلومات الطبية', en: 'Frequently Asked Questions' },
    title: { ar: 'كل ما تودين معرفته عن فيشي نورماديرم', en: 'Everything You Need to Know' },
    openFirst: false,
  },
  order: {
    unitLabel: {
      ar: 'فيشي نورماديرم فيتوسوليوشن 200مل',
      en: 'Vichy Normaderm Phytosolution 200ml unit',
    },
    subtitle: {
      ar: 'املئي البيانات التالية وسنقوم بتوصيل طلبك حتى باب منزلك خلال 3 إلى 7 أيام.',
      en: 'Fill in your details; our courier delivers right to your door within 3 to 7 days.',
    },
  },
  similar: {
    categoryId: 3,
    badge: { ar: 'روتين العناية المتكامل', en: 'Complete Daily Routine' },
    title: {
      ar: 'منتجات تنقية وعناية بالبشرة تكمل روتينك',
      en: 'Complementary Skincare & Acne Care',
    },
    subtitle: {
      ar: 'منتجات مختارة بعناية من صفصافة لتحقيق أفضل توازن ونقاء لبشرتك',
      en: 'Handpicked products from Safsafah to complement your daily purification ritual',
    },
  },
  sticky: {
    shortName: { ar: 'فيشي نورماديرم 200مل', en: 'Vichy Normaderm 200ml' },
    fallbackImage: '/products/vichy-normaderm/main.jpeg',
    imageFit: 'contain',
    maximumFractionDigits: 0,
    alwaysVisible: true,
  },
};

export const VICHY_NORMADERM_TESTIMONIALS: LandingTestimonialsContent = {
  eyebrow: {
    ar: 'آراء حقيقية لمشتريات موثقة · نون مصر',
    en: 'Verified Buyer Reviews · Noon Egypt',
  },
  title: {
    ar: 'تجارب المستخدمين مع فيشي نورماديرم فيتوسوليوشن',
    en: 'What Verified Buyers Say About Vichy Normaderm',
  },
  distribution: [
    { stars: 5, percent: 81 },
    { stars: 4, percent: 10 },
    { stars: 3, percent: 3 },
    { stars: 2, percent: 1 },
    { stars: 1, percent: 5 },
  ],
  source: { ar: 'نون مصر', en: 'Noon Egypt' },
};
