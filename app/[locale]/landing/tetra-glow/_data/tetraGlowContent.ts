import type { LandingClosingContent } from '@/components/landing/types';
import { Sparkles, ShieldCheck, Feather, HeartHandshake } from 'lucide-react';
import type { LandingPillarsContent } from '@/components/landing/sections/LandingPillars';
import type { LandingComparisonContent } from '@/components/landing/sections/LandingComparison';

/** Copy for this landing page's shared sections. Imported by the server page only. */
export const TETRA_GLOW_PILLARS: LandingPillarsContent = {
  eyebrow: { ar: 'لماذا تختارين تيترا جلو؟', en: 'Why Choose Tetra Glow?' },
  title: {
    ar: 'العناية المتكاملة بالمناطق الحساسة بأسلوب علمي فاخر',
    en: 'Dermatological Care Crafted For Delicate Intimate Areas',
  },
  pillars: [
    {
      icon: Sparkles,
      titleAr: 'تفتيح رباعي الفعالية (Quad-Action)',
      titleEn: 'Quad-Action Brightening Science',
      descAr:
        'تكامل علمي مدروس بين اللوميسكين وحمض الترانيكساميك ومستخلص عرق السوس وفيتامين سي النانوي لتفتيح تدريجي دائم وآمن.',
      descEn:
        'Synergistic fusion of Lumiskin, Tranexamic Acid, Licorice Extract, and Nano-C for long-lasting, safe tone correction.',
    },
    {
      icon: ShieldCheck,
      titleAr: 'أمان فائق للمناطق الحساسة',
      titleEn: 'Safe for Delicate & Intimate Skin',
      descAr:
        'مصمم خصيصاً ليناسب طبيعة الجلد الرقيق المعرض للاحتكاك، وخالٍ تماماً من الهيدروكينون والبارابين والكحول والمواد المسببة للتحسس.',
      descEn:
        'Specifically formulated for thin friction-prone skin; 100% free of hydroquinone, parabens, alcohol, and harsh exfoliants.',
    },
    {
      icon: Feather,
      titleAr: 'قوام مخملي غير لزج سريع الامتصاص',
      titleEn: 'Ultra-Light Velvety Non-Greasy Finish',
      descAr:
        'يمتصه الجلد في ثوانٍ معدودة دون ترك أي أثر دهني أو لزوجة، مما يمنحك راحة تامة طوال اليوم وانتعاشاً مستمراً.',
      descEn:
        'Absorbs instantly in seconds without tackiness or residue, allowing effortless comfort beneath clothing all day long.',
    },
    {
      icon: HeartHandshake,
      titleAr: 'ترميم وتنعيم حاجز البشرة',
      titleEn: 'Barrier Repair & Intense Moisture',
      descAr:
        'غني بالسكوالين وزيوت اللوز والجوجوبا والبانثينول لمنع الجفاف والخشونة التي تعد السبب الأول في اسمرار الاحتكاك.',
      descEn:
        'Fortified with Squalane, Sweet Almond, Jojoba, and Panthenol to protect moisture and prevent friction irritation.',
    },
  ],
  stats: [
    {
      value: '98%',
      label: { ar: 'رضا العميلات عن النعومة الفورية', en: 'Instant Silkiness Satisfaction' },
    },
    {
      value: '2-4',
      label: { ar: 'أسابيع لتوحيد لون البشرة', en: 'Weeks to Noticeable Brightening' },
    },
    {
      value: '0%',
      label: { ar: 'هيدروكينون أو كحول مسبب للجفاف', en: 'Hydroquinone or Harsh Alcohol' },
    },
    {
      value: '100%',
      label: { ar: 'آمن ومناسب للاستخدام اليومي', en: 'Safe for Daily Gentle Care' },
    },
  ],
};

export const TETRA_GLOW_COMPARISON: LandingComparisonContent = {
  eyebrow: { ar: 'مقارنة الشفافية', en: 'Direct Comparison' },
  title: {
    ar: 'تيترا جلو مقابل كريمات التفتيح التقليدية',
    en: 'Tetra Glow vs. Ordinary Whitening Creams',
  },
  featureHeader: { ar: 'الميزة / المعيار', en: 'Feature / Criterion' },
  ourLabel: { ar: 'كريم تيترا جلو 50 جم', en: 'Tetra Glow Cream 50g' },
  otherLabel: { ar: 'كريمات التفتيح التجارية', en: 'Ordinary Bleaches' },
  rows: [
    {
      featureAr: 'أمان خاص بالمناطق الحساسة والبكيني',
      featureEn: 'Formulated Specifically for Sensitive Zones',
      ours: true,
      others: false,
      detailAr: 'مضبوط على درجة الحموضة الفسيولوجية الطبيعية',
      detailEn: 'pH-balanced for intimate delicate skin',
    },
    {
      featureAr: 'خالٍ تماماً من الهيدروكينون والكورتيزون',
      featureEn: 'Free of Hydroquinone & Cortisone',
      ours: true,
      others: false,
      detailAr: 'لا يسبب اسمراراً عكسياً أو ترققاً في الجلد',
      detailEn: 'Prevents rebound darkening and tissue thinning',
    },
    {
      featureAr: 'تقشير لطيف بدون تسلخ أو التهاب أو لسع',
      featureEn: 'Gentle Renewal without Peeling or Stinging',
      ours: true,
      others: false,
      detailAr: 'بحمض الماندليك الطبيعي ذو الجزيئات الآمنة',
      detailEn: 'Large molecular Mandelic Acid prevents burns',
    },
    {
      featureAr: 'قوام مخملي سريع الامتصاص غير لزج',
      featureEn: 'Fast-Absorbing Non-Greasy Velvety Texture',
      ours: true,
      others: false,
      detailAr: 'لا يترك أثراً دهنياً ولا يلطخ الملابس',
      detailEn: 'Zero sticky residue, will not stain clothing',
    },
    {
      featureAr: 'ترميم حاجز البشرة وترطيب عميق مستمر',
      featureEn: 'Skin Barrier Lipid Restoration & Hydration',
      ours: true,
      others: false,
      detailAr: 'بالسكوالين والبانثينول وزيوت اللوز الطبيعية',
      detailEn: 'With Squalane, Panthenol, and Sweet Almond oils',
    },
  ],
};

export const TETRA_GLOW_CLOSING: LandingClosingContent = {
  faq: {
    eyebrow: { ar: 'الأسئلة الشائعة', en: 'Frequently Asked Questions' },
    title: { ar: 'إجابات واضحة لكل ما يشغلك', en: 'Clear Answers to Your Common Inquiries' },
    openFirst: true,
  },
  order: {
    unitLabel: { ar: 'عبوة تيترا جلو 50 جم', en: 'Tetra Glow 50g unit' },
    subtitle: {
      ar: 'املئي البيانات التالية وسنقوم بتوصيل طلبك حتى باب منزلك في تغليف سري ومحكم تماماً.',
      en: 'Fill in your details; our courier delivers in 100% discreet packaging right to your door.',
    },
  },
  similar: {
    categoryId: 6,
    badge: { ar: 'عناية متكاملة', en: 'Complete Routine' },
    title: { ar: 'منتجات تفتيح وعناية مشابهة', en: 'Similar Brightening & Care Products' },
    subtitle: {
      ar: 'منتجات مختارة بعناية لتكملة روتين العناية وتوحيد لون البشرة',
      en: 'Handpicked products to complement your daily care and radiance routine',
    },
  },
  sticky: {
    shortName: { ar: 'تيترا جلو 50 جم', en: 'Tetra Glow 50g' },
    fallbackImage: '/products/tetra-glow/main.png',
    imageFit: 'cover',
    maximumFractionDigits: 0,
  },
};
