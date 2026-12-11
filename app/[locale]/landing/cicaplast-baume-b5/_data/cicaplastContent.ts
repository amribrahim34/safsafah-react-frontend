import type { LandingClosingContent } from '@/components/landing/types';
import { Sparkles, ShieldCheck, HeartHandshake, Baby } from 'lucide-react';
import type { LandingPillarsContent } from '@/components/landing/sections/LandingPillars';
import type { LandingComparisonContent } from '@/components/landing/sections/LandingComparison';

/** Copy for this landing page's shared sections. Imported by the server page only. */
export const CICAPLAST_PILLARS: LandingPillarsContent = {
  eyebrow: {
    ar: 'لماذا يوصي به أطباء الجلدية حول العالم؟',
    en: 'Why Dermatologists Globally Recommend Cicaplast B5+',
  },
  title: {
    ar: 'البلسم العلاجي الأكثر شمولاً وترميماً لحاجز البشرة',
    en: 'The Ultimate Dermatological Multi-Repairing Barrier Balm',
  },
  pillars: [
    {
      icon: Sparkles,
      titleAr: 'مركب تريبيوما (Tribioma™) المبتكر',
      titleEn: 'Patented Tribioma™ Microbiome Science',
      descAr:
        'مركب بريبيوتيك فريد يعيد توازن الميكروبيوم الطبيعي على سطح البشرة، مما يسرع عملية التئام وترميم الحاجز الواقي.',
      descEn:
        'Exclusive prebiotic complex rebalancing cutaneous microflora, drastically speeding up barrier reconstruction.',
    },
    {
      icon: ShieldCheck,
      titleAr: 'تركيز 5٪ من البانثينول الطبي (Vitamin B5)',
      titleEn: 'High-Concentration 5% Panthenol',
      descAr:
        'تسكين وتلطيف فوري للإحساس بالحرقان والوخز والاحمرار الناتج عن الجفاف الشديد، الليزر، أو التقشير الكيميائي.',
      descEn:
        'Instant intense relief from burning, itching and extreme redness induced by winter dryness or clinical procedures.',
    },
    {
      icon: HeartHandshake,
      titleAr: 'ماديكاسوسايد النقي (Madecassoside)',
      titleEn: 'Pure Madecassoside Centella Extract',
      descAr:
        'مستخلص بيولوجي يحفز تجدد الأنسجة ويقضي على التشققات الدقيقة في الوجه والجسم والشفاه بفعالية وسرعة فائقة.',
      descEn:
        'Potent botanical active stimulating cellular renewal to heal micro-cracks and epidermal damage cleanly.',
    },
    {
      icon: Baby,
      titleAr: 'عناية شاملة لجميع أفراد الأسرة',
      titleEn: 'Safe for the Entire Family & Infants',
      descAr:
        'مختبر سريرياً وآمن للاستخدام اليومي على الرضع من عمر 3 أشهر والأطفال والبالغين على الوجه والجسم والشفاه.',
      descEn:
        'Pediatrically tested and proven safe for delicate infant skin from 3 months, toddlers, adults and seniors.',
    },
  ],
  stats: [
    { value: '100%', label: { ar: 'راحة فورية للبشرة المتهيجة', en: 'Instant Soothing Comfort' } },
    {
      value: '5%',
      label: { ar: 'تركيز البانثينول الطبي المسكن', en: 'Concentrated Medical Panthenol' },
    },
    {
      value: '14-in-1',
      label: { ar: 'استخدام علاجي متعدد للجسم والوجه', en: 'Multi-Purpose Clinical Indications' },
    },
    {
      value: '100ml',
      label: { ar: 'العبوة العائلية الكبرى الأكثر توفيراً', en: 'Large Family Value Size' },
    },
  ],
};

export const CICAPLAST_COMPARISON: LandingComparisonContent = {
  eyebrow: { ar: 'مقارنة الشفافية والنتائج', en: 'Direct Clinical Comparison' },
  title: {
    ar: 'سيكابلاست بوم +B5 مقابل كريمات الترطيب التجارية العادية',
    en: 'Cicaplast Baume B5+ vs. Ordinary Moisturizers',
  },
  featureHeader: { ar: 'الميزة / المعيار العلاجي', en: 'Clinical Feature / Criterion' },
  ourLabel: { ar: 'سيكابلاست بوم +B5', en: 'Cicaplast Baume B5+' },
  otherLabel: { ar: 'الكريمات التجارية العادية', en: 'Ordinary Creams' },
  rows: [
    {
      featureAr: 'ترميم ميكروبيوم البشرة بمركب تريبيوما (Tribioma™)',
      featureEn: 'Patented Tribioma™ Microbiome Prebiotic Science',
      ours: true,
      others: false,
      detailAr: 'يسرع التعافي الطبيعي ويقضي على البكتيريا الضارة',
      detailEn: 'Accelerates biological barrier repair and inhibits bad bacteria',
    },
    {
      featureAr: 'تركيز طبي عالٍ 5٪ من البانثينول (Vitamin B5)',
      featureEn: 'High Medical 5% Panthenol Concentration',
      ours: true,
      others: false,
      detailAr: 'تسكين فوري للحرقان والالتهاب والاحمرار الشديد',
      detailEn: 'Immediate cooling and anti-inflammatory relief from burning',
    },
    {
      featureAr: 'ماديكاسوسايد النقي لتحفيز التئام الأنسجة ومنع الندبات',
      featureEn: 'Pure Madecassoside Centella for Scar & Tissue Repair',
      ours: true,
      others: false,
      detailAr: 'يعالج التشققات الدقيقة وآثار الليزر والتقشير الكيميائي',
      detailEn: 'Repairs micro-fissures and post-peel/laser sensitivity',
    },
    {
      featureAr: 'درع معدني واقٍ ومطهر (نحاس + زنك + منجنيز)',
      featureEn: 'Anti-Bacterial Mineral Shield (Copper, Zinc, Manganese)',
      ours: true,
      others: false,
      detailAr: 'بيئة معقمة تمنع تلوث الجروح السطحية والتشققات',
      detailEn: 'Creates a clean, purified healing ecosystem for compromised skin',
    },
    {
      featureAr: 'خالٍ تماماً من العطور ومناسب للرضع من عمر 3 أشهر',
      featureEn: '100% Fragrance-Free, Pediatric Safe from 3 Months',
      ours: true,
      others: false,
      detailAr: 'لا يسد المسام (Non-Comedogenic) ومضاد تام للحساسية',
      detailEn: 'Non-comedogenic, hypoallergenic, and safe for delicate infant skin',
    },
  ],
};

export const CICAPLAST_CLOSING: LandingClosingContent = {
  faq: {
    eyebrow: { ar: 'الأسئلة الشائعة والمعلومات الطبية', en: 'Frequently Asked Questions' },
    title: { ar: 'كل ما تودين معرفته عن سيكابلاست بوم +B5', en: 'Everything You Need to Know' },
    openFirst: false,
  },
  order: {
    unitLabel: { ar: 'عبوة سيكابلاست بوم +B5 بحجم 100 مل', en: 'Cicaplast Baume B5+ 100ml unit' },
    subtitle: {
      ar: 'املئي البيانات التالية وسنقوم بتوصيل طلبك حتى باب منزلك في تغليف سري ومحكم تماماً خلال 3 إلى 7 أيام.',
      en: 'Fill in your details; our courier delivers right to your door in secure packaging within 3 to 7 days.',
    },
  },
  similar: {
    categoryId: 1,
    badge: { ar: 'عناية وترميم متكامل', en: 'Complete Barrier Routine' },
    title: { ar: 'منتجات ترطيب وترميم مشابهة', en: 'Similar Barrier Repair Products' },
    subtitle: {
      ar: 'منتجات مختارة بعناية من صفصافة لتهدئة وترميم حاجز البشرة الحساسة',
      en: 'Handpicked products from Safsafah to restore and soothe sensitive skin',
    },
  },
  sticky: {
    shortName: { ar: 'سيكابلاست بوم +B5 (100 مل)', en: 'Cicaplast B5+ 100ml' },
    fallbackImage: '/products/cicaplast-b5/main.jpg',
    imageFit: 'contain',
    maximumFractionDigits: 0,
  },
};
