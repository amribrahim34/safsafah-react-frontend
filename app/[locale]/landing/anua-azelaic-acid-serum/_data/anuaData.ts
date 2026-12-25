import type { CSSProperties } from 'react';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
  type LandingProductContent,
} from '@/components/landing/types';
import type { LandingBeforeAfterContent } from '@/components/landing/sections/LandingBeforeAfter';
import type { LandingFitCheckContent } from '@/components/landing/sections/LandingFitCheck';
import type { LandingHighlightsContent } from '@/components/landing/sections/LandingHighlights';
import type { LandingIngredientsContent } from '@/components/landing/sections/LandingIngredientsPanel';
import type { LandingSalesHeroCopy } from '@/components/landing/sections/LandingSalesHero';
import type { LandingTimelineContent } from '@/components/landing/sections/LandingTimeline';
import type { LandingUsageContent } from '@/components/landing/sections/LandingUsageSteps';
import type { LandingVideoItem } from '@/components/landing/sections/LandingVideos';
import { offerPriceText } from '@/lib/landing-offer';
import type { LandingPageConfig } from '@/lib/landing-seo';

const IMAGES = '/products/anua-azelaic-serum';

/** The packshot, for places too small for an advert: the sticky bar. */
export const packImage = (product: LandingProductContent) => product.images.find((i) => i.id === 'pack')!;

/**
 * Anua's leaf green in place of the site's teal, inside this page only. Tailwind v4 colours are
 * CSS variables, so the shared price, form, FAQ and sticky bar follow along. 700 and up keep
 * white text above 4.5:1.
 */
export const GREEN_THEME = {
  '--color-teal-50': '#f4f9ec',
  '--color-teal-100': '#e6f2d4',
  '--color-teal-200': '#cfe5ac',
  '--color-teal-300': '#b0d57c',
  '--color-teal-400': '#8bc24a',
  '--color-teal-500': '#6ba62e',
  '--color-teal-600': '#548a22',
  '--color-teal-700': '#3f701b',
  '--color-teal-800': '#305615',
  '--color-teal-900': '#203a0e',
} as CSSProperties;

/**
 * Written content only. Price and stock come from the backend (product 280).
 *
 * Claims follow the catalog description, the box and Anua's own product page. Anua's advert
 * graphics ("agreed" surveys, the celebrity ad) are not used. The one exception is its before
 * and after pair below, shown as Anua's test. They are the brand's tests, not ours, and the serum's real-world performance is openly debated by
 * dermatologists. The page says so in its FAQ instead of hiding it. No reviews of our own yet.
 */
export const ANUA_PRODUCT: LandingProductContent & { sku: string; brand: string } = {
  id: 280,
  sku: 'ANUA0013',
  brand: 'Anua',
  slug: 'anua-azelaic-acid-serum',
  nameAr: 'أنوا سيروم أزيليك أسيد 10% + هيالورونيك لتهدئة البشرة وتقليل الاحمرار 30 مل',
  nameEn: 'Anua Azelaic Acid 10% + Hyaluron Serum for Calming, Redness Relief & Hydration 30ml',
  taglineAr: 'سيروم كوري خفيف لتهدئة الاحمرار والبشرة الحساسة، بأزيليك أسيد وهيالورونيك ونياسيناميد.',
  taglineEn: 'A light Korean serum with azelaic acid, hyaluronic acid and niacinamide to calm redness and sensitive skin.',
  size: '30 ml',
  rating: 0,
  ratingCount: 0,
  images: [
    {
      id: 'pack',
      src: `${IMAGES}/pack.jpg`,
      altAr: 'زجاجة سيروم أنوا أزيليك أسيد 10 هيالورونيك بغطاء قطارة',
      altEn: 'Anua Azelaic Acid 10 Hyaluron serum dropper bottle',
      captionAr: 'العبوة 30 مل',
      captionEn: '30 ml bottle',
    },
    {
      id: 'key',
      src: `${IMAGES}/key-visual.jpg`,
      altAr: 'صورة أنوا الرسمية للسيروم: الزجاجة ملفوفة بنبتة خضراء',
      altEn: 'Anua official key visual: the serum bottle wrapped in a green vine',
      captionAr: 'من صور أنوا الرسمية',
      captionEn: 'From Anua',
      bare: true,
    },
    {
      id: 'box',
      src: `${IMAGES}/box-front.jpg`,
      altAr: 'علبة سيروم أنوا أزيليك أسيد 10 هيالورونيك من الأمام',
      altEn: 'Front of the Anua Azelaic Acid 10 Hyaluron serum box',
      captionAr: 'العلبة من الأمام',
      captionEn: 'The box, front',
      bare: true,
    },
    {
      id: 'label',
      src: `${IMAGES}/box-label.jpg`,
      altAr: 'ضهر العلبة وعليه قائمة المكونات واسم الشركة المصنّعة',
      altEn: 'Back of the box with the ingredient list and the manufacturer',
      captionAr: 'ضهر العلبة: المكونات والمصنّع',
      captionEn: 'Back of the box: ingredients and manufacturer',
      bare: true,
    },
    {
      id: 'range',
      src: `${IMAGES}/range.jpg`,
      altAr: 'سيروم أنوا أزيليك مع التونر والمرطب من نفس الخط',
      altEn: 'The Anua azelaic serum with the toner and moisturiser from the same line',
      captionAr: 'نفس الخط: تونر وسيروم ومرطب',
      captionEn: 'The same line: toner, serum, moisturiser',
      bare: true,
    },
  ],
  ingredients: [],
  reviews: [],
  highlightsAr: ['يهدّي الاحمرار والبشرة المتهيجة', 'يساعد على تقليل الحبوب وآثارها', 'قوام مائي خفيف بدون عطر صناعي'],
  highlightsEn: ['Calms redness and irritated skin', 'Helps reduce breakouts and marks', 'Light watery texture, no artificial fragrance'],
  safetyBadgesAr: ['بدون عطر صناعي', 'غير كوميدوجينيك'],
  safetyBadgesEn: ['No artificial fragrance', 'Non-comedogenic'],
  faqs: [
    {
      id: 'controversy',
      category: 'results',
      questionAr: 'شفت فيديوهات بتشكك في سيروم أنوا. هو بيشتغل فعلاً؟',
      questionEn: 'I have seen videos doubting the Anua serum. Does it work?',
      answerAr:
        'فيه أطباء جلدية بيناقشوا إزاي حمض الأزيليك بيشتغل في سيروم خفيف زي ده، مقارنةً بالعلاجات الطبية بتركيز 15 و20%. ده سيروم عناية لطيف، مش علاج بوصفة. بيناسب الاحمرار والبشرة الحساسة والحبوب الخفيفة، لكن الروزاشيا أو حب الشباب الشديد محتاجين دكتور جلدية. الأفضل تحكمي عليه بعد كام أسبوع استخدام منتظم مش بعد أيام، وشوفي فيديوهات المراجعات تحت.',
      answerEn:
        'Some dermatologists debate how well azelaic acid performs in a light serum like this compared with the 15 and 20% prescription treatments. This is a gentle skincare serum, not a prescription. It suits redness, sensitive skin and mild breakouts, but rosacea or severe acne needs a dermatologist. Judge it after a few weeks of regular use, not days, and watch the reviews above.',
    },
    {
      id: 'results',
      category: 'results',
      questionAr: 'هشوف نتيجة بعد قد إيه؟',
      questionEn: 'How soon will I see results?',
      answerAr: 'غالباً أول تحسن بيبان بعد حوالي شهر من الاستخدام المنتظم، وتقليل الحبوب بياخد من 6 لـ 8 أسابيع، والاحمرار ممكن لحد 12 أسبوع. والنتيجة بتختلف من بشرة لبشرة.',
      answerEn: 'A first improvement usually shows after about a month of regular use, fewer breakouts take 6 to 8 weeks, and redness can take up to 12 weeks. Results differ from skin to skin.',
    },
    {
      id: 'when',
      category: 'usage',
      questionAr: 'أستخدمه صبح ولا بالليل؟',
      questionEn: 'Morning or night?',
      answerAr: 'تقدري تستخدميه صباحاً ومساءً. ابدئي مرة أو مرتين في الأسبوع وزوّدي تدريجياً لحد مرتين في اليوم. الصبح لازم واقي شمس.',
      answerEn: 'You can use it morning and evening. Start with once or twice a week and build up to twice a day. Always follow with sunscreen in the morning.',
    },
    {
      id: 'amount',
      category: 'usage',
      questionAr: 'أحط منه كام؟',
      questionEn: 'How much do I use?',
      answerAr: 'من 1 لـ 2 نقطة في الأول، وممكن توصلي لحد 5 نقط تدريجياً. وزّعيه على وشك بعد التونر وقبل المرطب.',
      answerEn: 'Start with 1 to 2 drops and work up to 5 if your skin is happy. Spread it over your face after toner and before moisturiser.',
    },
    {
      id: 'sting',
      category: 'safety',
      questionAr: 'ممكن يحرق أو يعمل تقشير؟',
      questionEn: 'Can it sting or irritate?',
      answerAr: 'ممكن تحسي بوخز خفيف أول مرات الاستخدام، خصوصاً لو بشرتك حساسة. جرّبيه على مساحة صغيرة من الوش الأول، وبلاش تحطيه على جلد مجروح أو متهيج. لو الحرقان زاد، اغسليه وبطّلي استخدامه.',
      answerEn: 'A light tingle is possible in the first uses, especially on sensitive skin. Patch test on a small area first and keep it off broken or irritated skin. If it burns, rinse it off and stop.',
    },
    {
      id: 'actives',
      category: 'usage',
      questionAr: 'أستخدمه مع الريتينول أو فيتامين سي أو الأحماض؟',
      questionEn: 'Can I use it with retinol, vitamin C or other acids?',
      answerAr: 'دخّلي منتج واحد جديد في المرة، ومتبدأيش كلهم مع بعض. لو بتستخدمي ريتينول أو أحماض، وزّعيهم على ليالي مختلفة في الأول وراقبي بشرتك.',
      answerEn: 'Add one new active at a time rather than starting everything together. If you use retinol or other acids, put them on different nights at first and watch how your skin responds.',
    },
    {
      id: 'scars',
      category: 'results',
      questionAr: 'بيشيل الندبات العميقة؟',
      questionEn: 'Does it remove deep acne scars?',
      answerAr: 'لا. أنوا نفسها بتقول إنه مش مصمم لعلاج الندبات الغائرة أو المتحفّرة. هو بيساعد في الاحمرار وآثار الحبوب السطحية ولون البشرة.',
      answerEn: 'No. Anua itself says it is not designed for indented or textured scars. It helps with redness, surface marks after breakouts and skin tone.',
    },
    {
      id: 'pregnancy',
      category: 'safety',
      questionAr: 'ينفع مع الحمل أو الرضاعة؟',
      questionEn: 'Is it okay during pregnancy or breastfeeding?',
      answerAr: 'استشيري دكتورك قبل ما تضيفي أي منتج فعّال جديد في الحمل أو الرضاعة. ولو عندك حساسية من حمض الساليسيليك، خلي بالك إن فيه Betaine Salicylate، وهو من مشتقاته.',
      answerEn: 'Ask your doctor before adding any new active during pregnancy or breastfeeding. If you are sensitive to salicylic acid, note that it contains Betaine Salicylate, a derivative.',
    },
    {
      id: 'original',
      category: 'safety',
      questionAr: 'هل المنتج أصلي؟',
      questionEn: 'Is it original?',
      answerAr: 'أيوه. بنشتري من تجار موثوقين جربناهم كتير. وتقدري تقارني قائمة المكونات المكتوبة على ضهر العلبة في الصور فوق باللي هتستلميه.',
      answerEn: 'Yes. We buy from trusted merchants we have tried many times, and you can compare the ingredient list on the back of the box in the photos above with what you receive.',
    },
    {
      id: 'delivery',
      category: 'shipping',
      questionAr: 'التوصيل بياخد قد إيه والشحن بكام؟',
      questionEn: 'How long is delivery and what does shipping cost?',
      answerAr: `من 3 لـ 7 أيام لكل محافظات مصر، والدفع عند الاستلام. الشحن ${STANDARD_SHIPPING_COST} جنيه، ومجاني للطلبات من ${FREE_SHIPPING_THRESHOLD} جنيه.`,
      answerEn: `3 to 7 days to every governorate in Egypt, paid in cash on delivery. Shipping is ${STANDARD_SHIPPING_COST} EGP, free on orders from ${FREE_SHIPPING_THRESHOLD} EGP.`,
    },
    {
      id: 'returns',
      category: 'shipping',
      questionAr: 'لو عايزة أرجّعه؟',
      questionEn: 'Can I return it?',
      answerAr: 'تقدري ترجّعيه خلال 14 يوم من الاستلام طول ما العبوة مقفولة ومختومة ومش مستخدمة.',
      answerEn: 'Yes, within 14 days of delivery, as long as it is unopened, sealed and unused.',
    },
  ],
};

export const HERO_COPY: LandingSalesHeroCopy = {
  headline: {
    ar: 'سيروم أزيليك أسيد لتهدئة الاحمرار والبشرة الحساسة',
    en: 'Azelaic acid serum to calm redness and sensitive skin',
  },
  lede: {
    ar: 'سيروم كوري مائي خفيف بـ 10% أزيليك أسيد مع هيالورونيك ونياسيناميد. بتحطيه صبح أو بالليل بعد التونر، ومش بيسيب إحساس دهني.',
    en: 'A light, watery Korean serum with 10% azelaic acid, hyaluronic acid and niacinamide. Use it morning or night after toner; it does not feel greasy.',
  },
  points: [
    { icon: 'calm', ar: 'يهدّي الاحمرار والبشرة المتهيجة', en: 'Calms redness and irritated skin' },
    { icon: 'breakout', ar: 'يساعد على تقليل الحبوب وآثارها وتوحيد اللون', en: 'Helps reduce breakouts and marks and evens tone' },
    { icon: 'drop', ar: 'ترطيب بالهيالورونيك وبدون عطر صناعي', en: 'Hydrates with hyaluronic acid, no artificial fragrance' },
  ],
  badgePrimary: { ar: 'لتهدئة الاحمرار', en: 'Redness relief' },
  badgeSecondary: { ar: '30 مل، أزيليك أسيد 10%', en: '30 ml, 10% azelaic acid' },
  packaging: { ar: 'تغليف آمن', en: 'Packed securely' },
};

export const HIGHLIGHTS_CONTENT: LandingHighlightsContent = {
  title: { ar: 'باختصار', en: 'At a glance' },
  items: [
    { icon: 'calm', label: { ar: 'تهدئة', en: 'Calming' }, note: { ar: 'للاحمرار', en: 'For redness' } },
    { icon: 'breakout', label: { ar: 'حبوب أقل', en: 'Fewer breakouts' }, note: { ar: 'وآثارها', en: 'And their marks' } },
    { icon: 'drop', label: { ar: 'ترطيب', en: 'Hydration' }, note: { ar: 'بالهيالورونيك', en: 'Hyaluronic acid' } },
    { icon: 'feather', label: { ar: 'قوام خفيف', en: 'Light texture' }, note: { ar: 'مائي', en: 'Watery' } },
    { icon: 'fragranceFree', label: { ar: 'بدون عطر', en: 'No fragrance' }, note: { ar: 'صناعي', en: 'Artificial' } },
    { icon: 'lab', label: { ar: '10%', en: '10%' }, note: { ar: 'أزيليك أسيد', en: 'Azelaic acid' } },
  ],
};

/**
 * Cropped from Anua's official US product page for this serum (anua.com), read on 2026-12-25:
 * "Clinical Test Completed / P&K Skin Research Center / 2024.09.19-2024.10.21". The redness pair
 * on the same page is left out: its footnote describes a different product, a sunscreen.
 */
export const BEFORE_AFTER_CONTENT: LandingBeforeAfterContent = {
  title: { ar: 'قبل وبعد', en: 'Before and after' },
  image: {
    src: `${IMAGES}/before-after-anua-test.jpg`,
    width: 952,
    height: 600,
    alt: {
      ar: 'صورتين لنفس الحتة من البشرة: حبّاية حمرا قبل الاستخدام، وأثرها أخف بعد 4 أسابيع',
      en: 'The same patch of skin: a red spot before use, fainter after 4 weeks',
    },
  },
  summary: { ar: 'بعد 4 أسابيع: مساحة الحبّاية قلّت 22.8%', en: 'After 4 weeks: the spot area was 22.8% smaller' },
  source: {
    ar: 'صورة واختبار من شركة أنوا نفسها، أجراه مركز P&K لأبحاث البشرة من 19 سبتمبر لـ 21 أكتوبر 2024. مش تجربة عملاء صفصافة، والنتيجة بتختلف من بشرة لبشرة.',
    en: "Anua's own photo and test, run by P&K Skin Research Center from 19 September to 21 October 2024. Not Safsafah customers, and results vary from skin to skin.",
  },
};

export const FIT_CONTENT: LandingFitCheckContent = {
  title: { ar: 'هل السيروم ده مناسب لبشرتك؟', en: 'Is this serum right for your skin?' },
  goodTitle: { ar: 'مناسب ليكي لو', en: 'A good fit if' },
  good: [
    { icon: 'flare', ar: 'بشرتك حساسة أو بتحمرّ بسهولة', en: 'Your skin is sensitive or flushes easily' },
    { icon: 'breakout', ar: 'بتطلعلك حبوب من وقت للتاني وبتسيب آثار', en: 'You get occasional breakouts that leave marks' },
    { icon: 'feather', ar: 'عايزة سيروم مائي خفيف تحت المرطب', en: 'You want a light, watery serum under moisturiser' },
    { icon: 'sprout', ar: 'أول مرة تجرّبي أزيليك أسيد', en: 'This is your first azelaic acid' },
  ],
  badTitle: { ar: 'شوفي بدائل لو', en: 'Look elsewhere if' },
  bad: [
    { icon: 'doctor', ar: 'محتاجة علاج للروزاشيا أو حب الشباب الشديد: ده محتاج دكتور جلدية', en: 'You need treatment for rosacea or severe acne: that needs a dermatologist' },
    { icon: 'layers', ar: 'عندك ندبات غائرة أو متحفّرة', en: 'You have indented or textured scars' },
    { icon: 'damaged', ar: 'جلدك مجروح أو محروق من الشمس أو متهيج دلوقتي', en: 'Your skin is broken, sunburnt or irritated right now' },
    { icon: 'pregnancy', ar: 'حامل أو بترضّعي ولسه مسألتيش دكتورك', en: 'You are pregnant or breastfeeding and have not asked your doctor' },
  ],
};

export const INGREDIENTS_CONTENT: LandingIngredientsContent = {
  title: { ar: 'إيه اللي جواه؟', en: 'What is inside' },
  intro: {
    ar: 'أهم المكونات من القائمة المطبوعة على العلبة، وشغلة كل واحد فيهم.',
    en: 'The key ingredients from the list printed on the box, and what each one is for.',
  },
  items: [
    {
      icon: 'calm', name: { ar: 'Azelaic Acid', en: 'Azelaic Acid' },
      role: { ar: 'يهدّي ويوحّد', en: 'Calms and evens' },
      body: { ar: 'مكتوب على العلبة 10. معروف بتهدئة الاحمرار وتقليل الحبوب وآثارها.', en: 'Marked 10 on the box. Known for calming redness and easing breakouts and marks.' },
    },
    {
      icon: 'drop', name: { ar: 'Sodium Hyaluronate', en: 'Sodium Hyaluronate' },
      role: { ar: 'ترطيب', en: 'Hydration' },
      body: { ar: 'شكل من الهيالورونيك بيسحب الميّة للبشرة ويسيبها مرطبة.', en: 'A form of hyaluronic acid that draws water into the skin.' },
    },
    {
      icon: 'balance', name: { ar: 'Niacinamide', en: 'Niacinamide' },
      role: { ar: 'يوازن ويوحّد اللون', en: 'Balances and evens tone' },
      body: { ar: 'فيتامين B3 بيساعد على توازن البشرة وتوحيد لونها.', en: 'Vitamin B3 that helps balance the skin and even out tone.' },
    },
    {
      icon: 'leaf', name: { ar: 'Centella Asiatica + Madecassoside', en: 'Centella Asiatica + Madecassoside' },
      role: { ar: 'تهدئة', en: 'Soothing' },
      body: { ar: 'خلاصات السيكا بتهدّي البشرة المتهيجة.', en: 'Cica extracts that soothe irritated skin.' },
    },
    {
      icon: 'comfort', name: { ar: 'Panthenol + Allantoin', en: 'Panthenol + Allantoin' },
      role: { ar: 'راحة للبشرة', en: 'Comfort' },
      body: { ar: 'مكونات لطيفة بتقلّل الشد والجفاف.', en: 'Gentle ingredients that ease tightness and dryness.' },
    },
    {
      icon: 'barrier', name: { ar: 'Ceramide NP + Squalane', en: 'Ceramide NP + Squalane' },
      role: { ar: 'يدعم حاجز البشرة', en: 'Supports the barrier' },
      body: { ar: 'سيراميد وسكوالين بيساعدوا على حماية حاجز البشرة.', en: 'Ceramide and squalane that help protect the skin barrier.' },
    },
  ],
  fullList: {
    summary: { ar: 'قائمة المكونات الكاملة', en: 'Full ingredient list' },
    text: 'Water, Azelaic Acid, Propylene Glycol, Sodium Hydroxide, Dipropylene Glycol, 1,2-Hexanediol, Panthenol, Hydroxyethylcellulose, Betaine Salicylate, Glycerin, Biosaccharide Gum-1, Ethylhexylglycerin, Allantoin, Dipotassium Glycyrrhizate, Melia Azadirachta Leaf Extract, Camellia Sinensis Leaf Water, Sodium Hyaluronate, Melia Azadirachta Flower Extract, Niacinamide, Aloe Barbadensis Leaf Juice, Beta-Glucan, Centella Asiatica Extract, Centella Asiatica Leaf Extract, Centella Asiatica Root Extract, Madecassoside, Asiaticoside, Asiatic Acid, Madecassic Acid, Squalane, Zinc PCA, Butylene Glycol, Pentylene Glycol, Caprylyl/Capryl Glucoside, Hydrogenated Lecithin, Ceramide NP',
    source: {
      ar: 'منقولة من ضهر العلبة (الصورة الرابعة في المعرض). التركيبة بتتغيّر أحياناً، فالمكتوب على اللي هيوصلك هو المرجع.',
      en: 'Copied from the back of the box (fourth photo in the gallery). Formulas change sometimes, so the box you receive is the reference.',
    },
  },
};

export const USAGE_CONTENT: LandingUsageContent = {
  title: { ar: 'طريقة الاستخدام', en: 'How to use it' },
  steps: [
    { icon: 'rinse', title: { ar: 'نضّفي وحطي التونر', en: 'Cleanse and tone' }, body: { ar: 'اغسلي وشك وحطي التونر زي ما بتعملي.', en: 'Wash your face and apply toner as usual.' } },
    { icon: 'drops', title: { ar: 'نقطة أو اتنين', en: '1 to 2 drops' }, body: { ar: 'وزّعيهم على الوش كله بخبطات خفيفة.', en: 'Pat them over your whole face.' } },
    { icon: 'drop', title: { ar: 'المرطب', en: 'Moisturiser' }, body: { ar: 'استني دقيقة وبعدين حطي مرطبك.', en: 'Wait a minute, then apply your moisturiser.' } },
    { icon: 'sun', title: { ar: 'واقي الشمس صباحاً', en: 'Sunscreen by day' }, body: { ar: 'لو استخدمتيه الصبح، واقي الشمس خطوة أخيرة ضرورية.', en: 'If you use it in the morning, sunscreen is the essential last step.' } },
  ],
  tipsTitle: { ar: 'خدي بالك', en: 'Good to know' },
  tips: [
    { ar: 'ابدئي مرة أو مرتين في الأسبوع، وزوّدي تدريجياً لحد مرتين في اليوم.', en: 'Start once or twice a week and build up to twice a day.' },
    { ar: 'جرّبيه على مساحة صغيرة قبل أول استخدام، خصوصاً لو بشرتك حساسة.', en: 'Patch test on a small area before the first use, especially on sensitive skin.' },
    { ar: 'التأثير بيبان مع الاستمرار. اديله كام أسبوع قبل ما تحكمي عليه.', en: 'Results come with consistency. Give it a few weeks before you judge it.' },
  ],
};

/**
 * Timing read on 2026-12-25. It comes from azelaic acid medicines, mostly stronger than this serum:
 * dermnetnz.org/topics/azelaic-acid (some improvement after a month; rosacea up to 12 weeks),
 * the FDA label of Finacea 15% on dailymed.nlm.nih.gov (burning or stinging usually in the first
 * weeks; reassess after 12 weeks) and aad.org (acne: at least 6 to 8 weeks to fewer breakouts).
 * Do not tighten these or present them as this serum's own results.
 */
export const TIMELINE_CONTENT: LandingTimelineContent = {
  title: { ar: 'تتوقعي إيه أسبوع بأسبوع؟', en: 'What to expect, week by week' },
  intro: {
    ar: 'النتيجة مش بتيجي في يومين. ده الجدول التقريبي لحمض الأزيليك، وكل بشرة بتختلف.',
    en: 'Results do not come in two days. This is the usual timing for azelaic acid, and every skin differs.',
  },
  stages: [
    {
      icon: 'sprout', period: { ar: 'الأسبوع الأول', en: 'Week 1' },
      title: { ar: 'بشرتك بتتعوّد', en: 'Your skin gets used to it' },
      body: { ar: 'ممكن تحسي بوخز أو حرقان خفيف. ابدئي مرة أو مرتين في الأسبوع، ومتستنيش فرق لسه.', en: 'You may feel light tingling or stinging. Start once or twice a week, and do not expect a change yet.' },
    },
    {
      icon: 'calendarDays', period: { ar: 'الأسبوع 2 لـ 4', en: 'Weeks 2 to 4' },
      title: { ar: 'زوّدي بالراحة', en: 'Build up slowly' },
      body: { ar: 'لو بشرتك مرتاحة، زوّدي عدد المرات تدريجياً. الوخز غالباً بيكون في الأسابيع الأولى. ممكن تبدأي تلاحظي تحسن بسيط على آخر الشهر.', en: 'If your skin is comfortable, use it more often, step by step. Stinging mostly belongs to the first weeks. A little improvement may show by the end of the month.' },
    },
    {
      icon: 'breakout', period: { ar: 'الأسبوع 4 لـ 8', en: 'Weeks 4 to 8' },
      title: { ar: 'الحبوب تبدأ تقل', en: 'Breakouts start to ease' },
      body: { ar: 'في علاجات الحبوب، الفرق في عددها بياخد عادةً من 6 لـ 8 أسابيع على الأقل. الانتظام أهم من الكمية.', en: 'With acne treatments, fewer breakouts usually take at least 6 to 8 weeks. Regular use matters more than using more.' },
    },
    {
      icon: 'calendarCheck', period: { ar: 'الأسبوع 12 وبعده', en: 'Week 12 and after' },
      title: { ar: 'وقت الحكم', en: 'Time to judge' },
      body: { ar: 'الاحمرار ممكن ياخد لحد 12 أسبوع. ولو مفيش أي فرق بعدها، استشيري دكتور جلدية.', en: 'Redness can take up to 12 weeks. If nothing has changed by then, see a dermatologist.' },
    },
  ],
  warning: {
    ar: 'لو الحرقان أو الاحمرار شديد أو مستمر، بطّلي استخدامه واستشيري دكتور.',
    en: 'If burning or redness is strong or does not settle, stop using it and ask a doctor.',
  },
  source: {
    ar: 'المواعيد من DermNet والأكاديمية الأمريكية للأمراض الجلدية ونشرة دواء أزيليك أسيد 15% المعتمدة من FDA. دي مصادر عن حمض الأزيليك وعلاجات الحبوب، مش دراسة على السيروم ده، وتركيزه 10% فممكن تأثيره يكون أبطأ وأخف.',
    en: 'Timing from DermNet, the American Academy of Dermatology and the FDA label of a 15% azelaic acid medicine. These cover azelaic acid and acne treatment, not a study of this serum; at 10% it may act more slowly and mildly.',
  },
};

/**
 * Videos in two strips. Creator TikToks come from Safsafah's Google Drive folder "Anua videos"
 * and are copied into /public, because Drive's player is slow and breaks on phones. They are
 * vertical. We have not shown their content to a reviewer: captions say only what they are.
 * YouTube reviews were checked for embedding on 2026-12-20. None of these creators is a Safsafah
 * customer, so no caption may call them one.
 */
const tiktok = (handle: string): LandingVideoItem => ({
  kind: 'file',
  src: `/videos/anua-azelaic-acid-serum/${handle}.mp4`,
  poster: `/videos/posters/${handle}.jpg`,
  vertical: true,
  creator: `@${handle} · TikTok`,
  caption: { ar: 'تجربتها مع السيروم على تيك توك.', en: 'Their experience with the serum, from TikTok.' },
});

export const ANUA_CREATOR_VIDEOS: LandingVideoItem[] = [
  tiktok('enjyelmasryy'),
  tiktok('kamimeii'),
  tiktok('mariamelgameel'),
  tiktok('rawhankhaled'),
  tiktok('shahedhakie0'),
  tiktok('sophi_papaya'),
  tiktok('yourfavdouaa'),
];

export const ANUA_VIDEOS: LandingVideoItem[] = [
  {
    kind: 'youtube',
    id: '1Z7TYywzvY8',
    title: 'Does Anua Azelaic Acid Actually Work? The Controversy Explained',
    creator: 'Dr. Danny Guo',
    caption: { ar: 'دكتور جلدية بيشرح الجدل حوالين السيروم ده بصراحة (بالإنجليزي).', en: 'A dermatologist explains the debate around this serum (in English).' },
  },
  {
    kind: 'youtube',
    id: 'qeroNs6UK_Y',
    title: '30 days of Anua Azelaic Acid 10 Plus',
    creator: 'Laura Leanne',
    caption: { ar: '30 يوم استخدام مع تحديث بعد 4 شهور (بالإنجليزي).', en: '30 days of use plus a 4-month update.' },
  },
  {
    kind: 'youtube',
    id: '1sQUePV7Tig',
    title: 'anua azelaic acid 10 hyaluron redness soothing serum | trial + review',
    creator: 'alex greyson',
    caption: { ar: 'تجربة ومراجعة للسيروم (بالإنجليزي).', en: 'A trial and review of the serum.' },
  },
];

export const CREATOR_VIDEOS_COPY = {
  title: { ar: 'صنّاع محتوى جرّبوا السيروم', en: 'Creators try the serum' },
  note: {
    ar: 'فيديوهات من تيك توك. الآراء بتاعتهم، والنتيجة بتختلف من بشرة لبشرة.',
    en: 'Videos from TikTok. The opinions are theirs, and results vary from skin to skin.',
  },
};

export const VIDEOS_COPY = {
  title: { ar: 'شوفي مراجعات حقيقية قبل ما تطلبي', en: 'Watch real reviews before you order' },
  note: {
    ar: 'دي فيديوهات من صنّاع محتوى مستقلين على يوتيوب، مش عملاء صفصافة. الآراء بتاعتهم وبتختلف من بشرة لبشرة.',
    en: 'These are independent YouTube creators, not Safsafah customers. Opinions are theirs and results vary by skin.',
  },
};

export const FINAL_COPY = {
  title: { ar: 'بشرة أهدى بخطوة واحدة', en: 'Calmer skin in one step' },
  body: { ar: '30 مل، 1 لـ 2 نقطة بعد التونر.', en: '30 ml. 1 to 2 drops after toner.' },
};

export const ANUA_LANDING: LandingPageConfig<typeof ANUA_PRODUCT> = {
  product: ANUA_PRODUCT,
  path: '/landing/anua-azelaic-acid-serum',
  seo: {
    // The locale layout appends the store name.
    title: (isAr) => (isAr ? 'أنوا سيروم أزيليك أسيد 10% لتهدئة الاحمرار 30 مل' : 'Anua Azelaic Acid 10% Hyaluron Serum 30ml'),
    description: (isAr, offer) =>
      isAr
        ? `سيروم أنوا أزيليك أسيد 10 هيالورونيك${offerPriceText(offer, isAr)}. سيروم كوري خفيف يهدّي الاحمرار والبشرة الحساسة ويساعد على تقليل الحبوب وآثارها. الدفع عند الاستلام وتوصيل لكل المحافظات خلال 3 إلى 7 أيام.`
        : `Anua Azelaic Acid 10 Hyaluron serum${offerPriceText(offer, isAr)}. A light Korean serum that calms redness and sensitive skin and helps reduce breakouts and marks. Cash on delivery to every governorate in Egypt, 3 to 7 days.`,
    keywords: (isAr) =>
      isAr
        ? ['أنوا أزيليك أسيد', 'سيروم أنوا', 'سيروم أزيليك اسيد', 'سيروم لتهدئة الاحمرار', 'سيروم للبشرة الحساسة', 'سعر سيروم أنوا في مصر', 'anua azelaic acid']
        : ['anua azelaic acid serum', 'anua azelaic acid 10 hyaluron', 'azelaic acid serum egypt', 'redness serum', 'serum for sensitive skin', 'anua egypt'],
    fallbackImage: `${IMAGES}/key-visual.jpg`,
    imageType: 'image/jpeg',
  },
  schema: { brand: 'Anua', sku: 'ANUA0013', mpn: 'ANUA0013' },
  breadcrumb: {
    category: { ar: 'العناية بالبشرة', en: 'Skincare' },
    schemaLabel: { ar: 'سيروم أنوا أزيليك أسيد', en: 'Anua Azelaic Acid Serum' },
    label: { ar: 'سيروم أنوا أزيليك أسيد', en: 'Anua Azelaic Acid Serum' },
  },
};
