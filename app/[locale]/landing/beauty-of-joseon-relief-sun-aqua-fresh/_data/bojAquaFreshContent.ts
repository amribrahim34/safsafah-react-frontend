import type { LandingClosingContent } from '@/components/landing/types';
import { Droplets, ShieldCheck, Sun, Sparkles } from 'lucide-react';
import type { LandingPillarsContent } from '@/components/landing/sections/LandingPillars';
import type { LandingComparisonContent } from '@/components/landing/sections/LandingComparison';

/** Copy for this landing page's shared sections. Imported by the server page only. */
export const BOJ_AQUA_FRESH_PILLARS: LandingPillarsContent = {
  eyebrow: { ar: 'الجيل الجديد من واقي الشمس الكوري', en: 'Next-Generation K-Beauty Sun Care' },
  title: {
    ar: 'لماذا يعشق الجميع ريليف صن أكوا فريش في مصر؟',
    en: 'Why Everyone in Egypt Is Switching to Relief Sun Aqua-fresh',
  },
  pillars: [
    {
      icon: Droplets,
      titleAr: 'قوام أكوا مائي فائق الخفة',
      titleEn: 'Featherlight Aqua-Lotion Texture',
      descAr:
        'يمتص خلال ثوانٍ معدودة ليمنح بشرتك ترطيباً منعشاً بدون أي لمعان دهني أو ثقل حتى في ذروة حر الصيف.',
      descEn:
        'Absorbs in seconds with a cooling watery burst—zero grease, zero stickiness, and zero heavy film even in humid heat.',
    },
    {
      icon: Sun,
      titleAr: 'حماية قصوى SPF50+ PA++++',
      titleEn: 'Clinical SPF50+ PA++++ Shield',
      descAr:
        'فلاتر كورية متطورة تحجب أشعة UVA المسببة للتجاعيد والتصبغات وأشعة UVB المسببة لحروق الشمس والاسمرار.',
      descEn:
        'Photostable Korean UV filters deliver broad-spectrum defense against UVA dark spots and UVB sunburn.',
    },
    {
      icon: Sparkles,
      titleAr: '30٪ ماء بذور الأرز + فيتامين B5',
      titleEn: '30% Rice Seed Water + Vitamin B5',
      descAr:
        'مزيج مغذٍ يجمع بين إشراقة الأرز الكوري وتهدئة البانثينول لتقوية حاجز البشرة ومنع تهيجها من الشمس.',
      descEn:
        'Nourishing synergy of Korean Rice Seed Water and Panthenol to brighten skin tone, lock in hydration, and calm redness.',
    },
    {
      icon: ShieldCheck,
      titleAr: 'بدون أثر أبيض أو انسداد للمسام',
      titleEn: 'Zero White Cast & Non-Comedogenic',
      descAr:
        'شفاف تماماً على جميع درجات البشرة ومثالي للبشرة الدهنية والمختلطة والمعرضة للحبوب وتحت المكياج.',
      descEn:
        'Dries 100% invisible on all skin tones without pilling under makeup or clogging pores on acne-prone skin.',
    },
  ],
  stats: [
    { value: 'SPF50+', label: { ar: 'أعلى حماية كورية PA++++', en: 'Maximum PA++++ UVA Defense' } },
    { value: '30%', label: { ar: 'ماء بذور الأرز النقي', en: 'Pure Rice Seed Water' } },
    { value: '0%', label: { ar: 'أثر أبيض أو ملمس دهني', en: 'White Cast or Greasy Shine' } },
    { value: '50ml', label: { ar: 'صنع في كوريا الجنوبية', en: 'Made in South Korea' } },
  ],
};

export const BOJ_AQUA_FRESH_COMPARISON: LandingComparisonContent = {
  eyebrow: { ar: 'مقارنة الشفافية والأداء', en: 'Direct Performance Comparison' },
  title: {
    ar: 'بيوتي أوف جوسون أكوا فريش مقابل واقيات الشمس التقليدية',
    en: 'BOJ Relief Sun Aqua-fresh vs. Ordinary Sunscreens',
  },
  featureHeader: { ar: 'الميزة / معيار الاختيار', en: 'Feature / Criterion' },
  ourLabel: { ar: 'أكوا فريش Rice + B5', en: 'BOJ Aqua-fresh' },
  otherLabel: { ar: 'واقيات الشمس التقليدية', en: 'Ordinary Sunscreens' },
  rows: [
    {
      featureAr: 'قوام مائي فائق الخفة بدون لمعان أو ملمس دهني',
      featureEn: 'Featherlight Watery Texture with Zero Greasy Shine',
      detailAr: 'يمتص فوراً في أجواء مصر الحارة والرطبة دون ثقل على البشرة',
      detailEn: 'Absorbs immediately in hot humid weather with zero heavy film',
      ours: true,
      others: false,
    },
    {
      featureAr: 'خالٍ تماماً من الأثر الأبيض (Zero White Cast)',
      featureEn: '100% Zero White Cast on All Skin Tones',
      detailAr: 'يندمج بشفافية تامة حتى مع وضع كمية الإصبعين الكاملة',
      detailEn: 'Dries completely invisible even with the full two-finger dose',
      ours: true,
      others: false,
    },
    {
      featureAr: 'غني بـ 30٪ ماء بذور الأرز وفيتامين B5 المهدئ',
      featureEn: 'Infused with 30% Rice Seed Water & Panthenol (B5)',
      detailAr: 'يرطب ويهدئ الاحمرار ويقوي حاجز البشرة طوال اليوم',
      detailEn: 'Hydrates, calms UV redness, and reinforces the skin barrier',
      ours: true,
      others: false,
    },
    {
      featureAr: 'لا يسد المسام ومناسب للبشرة الدهنية والمعرضة للحبوب',
      featureEn: 'Non-Comedogenic & Safe for Oily / Acne-Prone Skin',
      detailAr: 'خالٍ من الزيوت الثقيلة والعطور والبارابين المهيجة للمسام',
      detailEn: 'Free from heavy oils, synthetic fragrance, and parabens',
      ours: true,
      others: false,
    },
    {
      featureAr: 'ثبات مثالي تحت المكياج بدون تكتل أو حرقان للعين',
      featureEn: 'Seamless Under Makeup & Zero Eye Stinging',
      detailAr: 'يعمل كمرطب تمهيدي ناعم لا يتقشر أو يسبب دموعاً للعين',
      detailEn: 'Layers smoothly under foundation without pilling or eye irritation',
      ours: true,
      others: false,
    },
  ],
};

export const BOJ_AQUA_FRESH_CLOSING: LandingClosingContent = {
  faq: {
    eyebrow: { ar: 'الأسئلة الشائعة', en: 'Frequently Asked Questions' },
    title: {
      ar: 'كل ما تحتاجين معرفته عن بيوتي أوف جوسون أكوا فريش',
      en: 'Everything You Need to Know About Relief Sun Aqua-fresh',
    },
    openFirst: true,
  },
  order: {
    unitLabel: {
      ar: 'عبوة بيوتي أوف جوسون أكوا فريش 50 مل',
      en: 'Beauty of Joseon Aqua-fresh 50ml unit',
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
      ar: 'منتجات أصلية 100٪ مختارة بعناية من صفصافة لحماية وإشراقة بشرتك',
      en: '100% authentic skincare curated by Safsafah for healthy, glowing skin',
    },
  },
  sticky: {
    shortName: { ar: 'بيوتي أوف جوسون أكوا فريش 50 مل', en: 'BOJ Aqua-fresh SPF50+ 50ml' },
    fallbackImage: '/products/boj-aqua-fresh/main.jpg',
    imageFit: 'contain',
    maximumFractionDigits: 0,
  },
};
