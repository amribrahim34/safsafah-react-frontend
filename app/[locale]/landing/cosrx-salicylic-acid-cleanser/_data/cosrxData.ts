import type { CSSProperties } from 'react';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
  type LandingProductContent,
} from '@/components/landing/types';
import type { LandingFitCheckContent } from '@/components/landing/sections/LandingFitCheck';
import type { LandingHighlightsContent } from '@/components/landing/sections/LandingHighlights';
import type { LandingIngredientsContent } from '@/components/landing/sections/LandingIngredientsPanel';
import type { LandingSalesHeroCopy } from '@/components/landing/sections/LandingSalesHero';
import type { LandingTimelineContent } from '@/components/landing/sections/LandingTimeline';
import type { LandingUsageContent } from '@/components/landing/sections/LandingUsageSteps';
import type { LandingVideoItem } from '@/components/landing/sections/LandingVideos';
import { offerPriceText } from '@/lib/landing-offer';
import type { LandingPageConfig } from '@/lib/landing-seo';

const IMAGES = '/products/cosrx-salicylic-cleanser';

/** The plain packshot, for places too small for an advert: the sticky bar. */
export const packImage = (product: LandingProductContent) => product.images.find((i) => i.id === 'pack')!;

/**
 * The red of the tube's label in place of the site's teal, inside this page only. Tailwind v4
 * colours are CSS variables, so the shared price, form, FAQ and sticky bar follow along. 700 and
 * up keep white text above 4.5:1.
 */
export const RED_THEME = {
  '--color-teal-50': '#fdf4f3',
  '--color-teal-100': '#fbe5e3',
  '--color-teal-200': '#f6c8c5',
  '--color-teal-300': '#ee9f9b',
  '--color-teal-400': '#e56f6e',
  '--color-teal-500': '#d84a4c',
  '--color-teal-600': '#c4353a',
  '--color-teal-700': '#a52a30',
  '--color-teal-800': '#852128',
  '--color-teal-900': '#5c161c',
} as CSSProperties;

/**
 * Written content only. Price and stock come from the backend (product 78).
 *
 * Claims follow the tube ("botanical ingredients and 0.5% salicylic acid ... whisk away impurities
 * and excess sebum") and the catalog description. Reviewers disagree on how gentle it is, so the
 * page says who should go slowly instead of repeating "non-drying". No reviews of our own yet.
 */
export const COSRX_PRODUCT: LandingProductContent & { sku: string; brand: string } = {
  id: 78,
  sku: 'CSRX0002',
  brand: 'COSRX',
  slug: 'cosrx-salicylic-acid-cleanser',
  nameAr: 'كوزركس غسول يومي بحمض الساليسيليك لتنقية البشرة وتقليل الحبوب 150 مل',
  nameEn: 'COSRX Salicylic Acid Daily Gentle Cleanser 150ml',
  taglineAr: 'غسول رغوي كوري بـ 0.5% حمض ساليسيليك ومكونات نباتية لتنضيف المسام والدهون الزيادة.',
  taglineEn: 'A Korean foaming cleanser with 0.5% salicylic acid and botanical ingredients for pores and excess oil.',
  size: '150 ml',
  rating: 0,
  ratingCount: 0,
  images: [
    {
      id: 'pack',
      src: `${IMAGES}/pack.jpg`,
      altAr: 'أنبوبة غسول كوزركس بحمض الساليسيليك 150 مل',
      altEn: 'COSRX Salicylic Acid Daily Gentle Cleanser 150 ml tube',
      captionAr: 'الأنبوبة 150 مل',
      captionEn: '150 ml tube',
    },
    {
      id: 'tube',
      src: `${IMAGES}/tube.jpg`,
      altAr: 'أنبوبة الغسول واقفة على خلفية حمراء',
      altEn: 'The cleanser tube standing on a red backdrop',
      captionAr: 'من صور كوزركس الرسمية',
      captionEn: 'From COSRX',
      bare: true,
    },
    {
      id: 'foam',
      src: `${IMAGES}/foam.jpg`,
      altAr: 'الأنبوبة وجنبها رغوة الغسول',
      altEn: 'The tube with a swipe of the cleanser foam',
      captionAr: 'الرغوة',
      captionEn: 'The foam',
      bare: true,
    },
    {
      id: 'texture',
      src: `${IMAGES}/texture.jpg`,
      altAr: 'قوام غسول كوزركس الأبيض الكريمي',
      altEn: 'The creamy white texture of the cleanser',
      captionAr: 'القوام',
      captionEn: 'The texture',
      bare: true,
    },
    {
      id: 'open',
      src: `${IMAGES}/open.jpg`,
      altAr: 'أنبوبتين من الغسول، واحدة منهم غطاها مفتوح',
      altEn: 'Two cleanser tubes, one with the cap open',
      captionAr: 'الغطاء قلاب',
      captionEn: 'Flip cap',
      bare: true,
    },
  ],
  ingredients: [],
  reviews: [],
  highlightsAr: ['ينضّف المسام ويشيل الدهون الزيادة', 'يقلّل الحبوب والرؤوس السوداء', 'تركيبة لطيفة للاستخدام اليومي'],
  highlightsEn: ['Cleans pores and removes excess oil', 'Helps with breakouts and blackheads', 'A gentle formula for daily use'],
  safetyBadgesAr: ['0.5% حمض ساليسيليك'],
  safetyBadgesEn: ['0.5% salicylic acid'],
  faqs: [
    {
      id: 'dry',
      category: 'safety',
      questionAr: 'هل بينشّف البشرة؟',
      questionEn: 'Will it dry out my skin?',
      answerAr:
        'مصمم للاستخدام اليومي وللبشرة الدهنية والمختلطة. لكن في ناس بتحس بشد، خصوصاً أصحاب البشرة الجافة أو الحساسة. ابدئي بمرة في اليوم (بالليل مثلاً)، وحطي مرطب بعده. لو حسيتي بشد أو حرقان، قلّلي المرات أو اغسليه وسيبيه على الوش أقل.',
      answerEn:
        'It is made for daily use and for oily and combination skin, but some people feel tightness, especially with dry or sensitive skin. Start with once a day (evening), follow with moisturiser, and cut back if you feel tight or a sting.',
    },
    {
      id: 'often',
      category: 'usage',
      questionAr: 'أستخدمه كام مرة في اليوم؟',
      questionEn: 'How often should I use it?',
      answerAr: 'مرة أو مرتين في اليوم. لو أول مرة تستخدمي حمض الساليسيليك، ابدئي بمرة بالليل.',
      answerEn: 'Once or twice a day. If this is your first time with salicylic acid, start with once in the evening.',
    },
    {
      id: 'how',
      category: 'usage',
      questionAr: 'أستخدمه إزاي؟',
      questionEn: 'How do I use it?',
      answerAr: 'كمية صغيرة على وش مبلول، دلّكي بلطف لحد ما يعمل رغوة لحوالي 20 لـ 30 ثانية، بعيد عن العينين، واشطفي كويس.',
      answerEn: 'A small amount on a wet face, massage gently into a foam for about 20 to 30 seconds, avoiding the eyes, then rinse well.',
    },
    {
      id: 'acids',
      category: 'usage',
      questionAr: 'أستخدمه مع سيروم أحماض أو ريتينول؟',
      questionEn: 'Can I use it with acid serums or retinol?',
      answerAr: 'ممكن، بس متبدأيش كل المنتجات القوية مع بعض. غسول بحمض ساليسيليك يوميا + سيروم تقشير كمان ممكن يكون كتير على بعض البشرات. دخّلي منتج واحد جديد في المرة وراقبي بشرتك.',
      answerEn: 'You can, but do not start every strong product at once. A daily salicylic cleanser plus an exfoliating serum can be a lot for some skin. Add one new product at a time and watch how your skin responds.',
    },
    {
      id: 'sunscreen',
      category: 'safety',
      questionAr: 'محتاجة واقي شمس؟',
      questionEn: 'Do I need sunscreen?',
      answerAr: 'أيوه، خصوصاً مع أي منتج فيه أحماض. واقي الشمس خطوة أساسية كل صباح.',
      answerEn: 'Yes, especially with any product that contains acids. Sunscreen is a daily morning must.',
    },
    {
      id: 'results',
      category: 'results',
      questionAr: 'هشوف نتيجة بعد قد إيه؟',
      questionEn: 'How soon will I see results?',
      answerAr: 'الغسول بيشتغل على تنضيف المسام والدهون من أول استخدام، لكن تقليل الحبوب بياخد وقت واستمرار. اديله من 4 لـ 6 أسابيع على الأقل قبل ما تحكمي. وحمض الساليسيليك في غسول بيتشطف بسرعة، فتأثيره أخف من سيروم أو علاج.',
      answerEn: 'It cleans pores and oil from the first wash, but fewer breakouts take at least 4 to 6 weeks of regular use. Salicylic acid in a cleanser is rinsed off quickly, so its effect is milder than a leave-on serum or a treatment.',
    },
    {
      id: 'pregnancy',
      category: 'safety',
      questionAr: 'ينفع مع الحمل أو الرضاعة؟ ولو بشرتي مجروحة؟',
      questionEn: 'Is it okay when pregnant, or on broken skin?',
      answerAr: 'استشيري دكتورك الأول في الحمل أو الرضاعة. وبلاش على جلد مجروح أو متهيج أو محروق من الشمس. ولو عندك حساسية من حمض الساليسيليك أو الأسبرين، متستخدميهوش.',
      answerEn: 'Ask your doctor first if you are pregnant or breastfeeding. Keep it off broken, irritated or sunburnt skin, and skip it if you are allergic to salicylic acid or aspirin.',
    },
    {
      id: 'original',
      category: 'safety',
      questionAr: 'هل المنتج أصلي؟',
      questionEn: 'Is it original?',
      answerAr: 'أيوه. بنشتري من تجار موثوقين جربناهم كتير، وبنشرح إزاي بنختارهم في صفحة "إزاي بنختار الموردين".',
      answerEn: 'Yes. We buy from trusted merchants we have tried many times, and we explain how we choose them on the "How we choose our suppliers" page.',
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
      answerAr: 'تقدري ترجّعيه خلال 14 يوم من الاستلام طول ما الأنبوبة مقفولة ومختومة ومش مستخدمة.',
      answerEn: 'Yes, within 14 days of delivery, as long as the tube is unopened, sealed and unused.',
    },
  ],
};

export const HERO_COPY: LandingSalesHeroCopy = {
  headline: {
    ar: 'غسول بحمض الساليسيليك لتنضيف المسام وتقليل الحبوب',
    en: 'Salicylic acid cleanser for clearer pores and fewer breakouts',
  },
  lede: {
    ar: 'غسول رغوي كوري بـ 0.5% حمض ساليسيليك ومكونات نباتية. بيشيل الدهون الزيادة والشوائب من على وشك في دقيقة، وتنفع كل يوم.',
    en: 'A Korean foaming cleanser with 0.5% salicylic acid and botanical ingredients. It lifts away excess oil and impurities in a minute and is made for daily use.',
  },
  points: [
    { icon: 'foam', ar: 'ينضّف المسام ويشيل الدهون الزيادة', en: 'Cleans pores and removes excess oil' },
    { icon: 'breakout', ar: 'يقلّل الحبوب والرؤوس السوداء', en: 'Helps with breakouts and blackheads' },
    { icon: 'calendarCheck', ar: 'تركيبة لطيفة للاستخدام اليومي', en: 'A gentle formula for daily use' },
  ],
  badgePrimary: { ar: 'للبشرة الدهنية والمعرّضة للحبوب', en: 'For oily, acne-prone skin' },
  badgeSecondary: { ar: '150 مل، ساليسيليك 0.5%', en: '150 ml, 0.5% salicylic acid' },
  packaging: { ar: 'تغليف آمن', en: 'Packed securely' },
};

export const HIGHLIGHTS_CONTENT: LandingHighlightsContent = {
  title: { ar: 'باختصار', en: 'At a glance' },
  items: [
    { icon: 'foam', label: { ar: 'تنضيف المسام', en: 'Clean pores' }, note: { ar: 'رغوة', en: 'Foaming' } },
    { icon: 'drops', label: { ar: 'دهون أقل', en: 'Less oil' }, note: { ar: 'للدهنية والمختلطة', en: 'Oily, combination' } },
    { icon: 'breakout', label: { ar: 'حبوب أقل', en: 'Fewer breakouts' }, note: { ar: 'ورؤوس سوداء', en: 'And blackheads' } },
    { icon: 'lab', label: { ar: '0.5%', en: '0.5%' }, note: { ar: 'ساليسيليك', en: 'Salicylic acid' } },
    { icon: 'leaf', label: { ar: 'مكونات نباتية', en: 'Botanicals' }, note: { ar: 'صفصاف وشجرة الشاي', en: 'Willow, tea tree' } },
    { icon: 'calendarCheck', label: { ar: 'يومي', en: 'Daily' }, note: { ar: 'مرة أو مرتين', en: 'Once or twice' } },
  ],
};

export const FIT_CONTENT: LandingFitCheckContent = {
  title: { ar: 'هل الغسول ده مناسب لبشرتك؟', en: 'Is this cleanser right for your skin?' },
  goodTitle: { ar: 'مناسب ليكي لو', en: 'A good fit if' },
  good: [
    { icon: 'drops', ar: 'بشرتك دهنية أو مختلطة', en: 'Your skin is oily or combination' },
    { icon: 'breakout', ar: 'بتعاني من الحبوب أو الرؤوس السوداء أو المسام المسدودة', en: 'You deal with breakouts, blackheads or clogged pores' },
    { icon: 'calendarCheck', ar: 'عايزة غسول واحد تستخدميه كل يوم', en: 'You want one cleanser for every day' },
    { icon: 'foam', ar: 'بتحبي الغسول الرغوي', en: 'You like a foaming cleanser' },
  ],
  badTitle: { ar: 'خدي بالك لو', en: 'Go slowly if' },
  bad: [
    { icon: 'air', ar: 'بشرتك جافة أو حساسة جداً: ابدئي بمرة كل يومين وراقبي', en: 'Your skin is dry or very sensitive: start every other day and watch' },
    { icon: 'damaged', ar: 'جلدك مجروح أو متهيج أو محروق من الشمس', en: 'Your skin is broken, irritated or sunburnt' },
    { icon: 'allergy', ar: 'عندك حساسية من حمض الساليسيليك أو الأسبرين', en: 'You are allergic to salicylic acid or aspirin' },
    { icon: 'pregnancy', ar: 'حامل أو بترضّعي ولسه مسألتيش دكتورك', en: 'You are pregnant or breastfeeding and have not asked your doctor' },
  ],
};

export const INGREDIENTS_CONTENT: LandingIngredientsContent = {
  title: { ar: 'إيه اللي جواه؟', en: 'What is inside' },
  intro: {
    ar: 'مكتوب على الأنبوبة: تركيبة بمكونات نباتية و0.5% حمض ساليسيليك. دي أهم المكونات في الغسول.',
    en: 'The tube says it is formulated with botanical ingredients and 0.5% salicylic acid. These are the key ingredients.',
  },
  items: [
    {
      icon: 'lab', name: { ar: 'Salicylic Acid 0.5%', en: 'Salicylic Acid 0.5%' },
      role: { ar: 'ينضّف المسام', en: 'Clears pores' },
      body: { ar: 'حمض BHA بيدخل في المسام ويذيب الدهون والخلايا الميتة اللي بتسدّها.', en: 'A BHA that gets into pores and helps dissolve the oil and dead cells that block them.' },
    },
    {
      icon: 'leaf', name: { ar: 'Willow Bark Water', en: 'Willow Bark Water' },
      role: { ar: 'مكوّن نباتي', en: 'Botanical' },
      body: { ar: 'ماء مستخلص من لحاء شجر الصفصاف، الشجرة اللي حمض الساليسيليك واخد اسمه منها.', en: 'Water from willow bark, the plant source salicylic acid is named after.' },
    },
    {
      icon: 'sprout', name: { ar: 'Tea Tree Leaf Oil', en: 'Tea Tree Leaf Oil' },
      role: { ar: 'للبشرة المعرّضة للحبوب', en: 'For acne-prone skin' },
      body: { ar: 'زيت شجرة الشاي، معروف باستخدامه في منتجات الحبوب.', en: 'Tea tree oil, a familiar ingredient in products for breakouts.' },
    },
    {
      icon: 'drop', name: { ar: 'Glycerin', en: 'Glycerin' },
      role: { ar: 'يخفّف الجفاف', en: 'Eases dryness' },
      body: { ar: 'مرطّب بيساعد البشرة تفضل مرتاحة بعد الغسيل.', en: 'A humectant that helps skin feel comfortable after washing.' },
    },
  ],
};

export const USAGE_CONTENT: LandingUsageContent = {
  title: { ar: 'طريقة الاستخدام', en: 'How to use it' },
  steps: [
    { icon: 'drop', title: { ar: 'بلّلي وشك', en: 'Wet your face' }, body: { ar: 'بمية فاترة، مش سخنة.', en: 'With lukewarm water, not hot.' } },
    { icon: 'foam', title: { ar: 'كمية صغيرة', en: 'A small amount' }, body: { ar: 'دلّكي بلطف لحد ما يعمل رغوة.', en: 'Massage gently into a foam.' } },
    { icon: 'timer', title: { ar: '20 لـ 30 ثانية', en: '20 to 30 seconds' }, body: { ar: 'ركّزي على منطقة T والمناطق اللي بتطلع فيها حبوب. بعيد عن العينين.', en: 'Focus on the T-zone and breakout areas. Keep away from the eyes.' } },
    { icon: 'rinse', title: { ar: 'اشطفي كويس', en: 'Rinse well' }, body: { ar: 'وحطي مرطب، وواقي شمس الصبح.', en: 'Then moisturiser, and sunscreen in the morning.' } },
  ],
  tipsTitle: { ar: 'خدي بالك', en: 'Good to know' },
  tips: [
    { ar: 'ابدئي بمرة في اليوم، وزوّدي لمرتين لو بشرتك مرتاحة.', en: 'Start with once a day and go to twice if your skin is comfortable.' },
    { ar: 'لو حسيتي بشد أو احمرار، قلّلي المرات.', en: 'If you feel tightness or redness, use it less often.' },
    { ar: 'الغسول بيتشطف بسرعة، فتأثيره أخف من السيروم. استمري كام أسبوع قبل ما تحكمي.', en: 'A cleanser is rinsed off quickly, so it is milder than a serum. Give it a few weeks before you judge.' },
  ],
};

/**
 * Timing read on 2026-12-25 from general salicylic acid and acne treatment guidance, not from tests
 * of this cleanser: medlineplus.gov/druginfo/meds/a607072.html (may worsen in the first days, full
 * benefit takes weeks), dermnetnz.org/topics/acne-treatment (dryness in the first 2 to 4 weeks) and
 * aad.org/when-acne-wont-clear (some improvement in 4 to 6 weeks, clearing in 2 to 3 months or more).
 */
export const TIMELINE_CONTENT: LandingTimelineContent = {
  title: { ar: 'تتوقعي إيه أسبوع بأسبوع؟', en: 'What to expect, week by week' },
  intro: {
    ar: 'تقليل الحبوب بياخد وقت. ده الجدول التقريبي مع حمض الساليسيليك، وكل بشرة بتختلف.',
    en: 'Fewer breakouts take time. This is the usual timing with salicylic acid, and every skin differs.',
  },
  stages: [
    {
      icon: 'sprout', period: { ar: 'أول كام يوم', en: 'The first few days' },
      title: { ar: 'بشرتك بتتعوّد', en: 'Your skin gets used to it' },
      body: { ar: 'ممكن تحسي بجفاف أو تهيج خفيف، وأحياناً الحبوب تزيد شوية في الأول. ابدئي بمرة في اليوم.', en: 'You may feel some dryness or irritation, and breakouts can look a little worse at first. Start with once a day.' },
    },
    {
      icon: 'air', period: { ar: 'الأسبوع 1 لـ 4', en: 'Weeks 1 to 4' },
      title: { ar: 'خلي بالك من الجفاف', en: 'Watch for dryness' },
      body: { ar: 'الجفاف مع منتجات الحبوب بيكون أكتر في أول أسبوعين لأربعة، وغالباً البشرة بتتعوّد. حطي مرطب خفيف، وقلّلي المرات لو محتاجة.', en: 'Acne products tend to dry the skin most in the first 2 to 4 weeks, and skin usually adjusts. Use a light moisturiser and cut back if you need to.' },
    },
    {
      icon: 'breakout', period: { ar: 'الأسبوع 4 لـ 6', en: 'Weeks 4 to 6' },
      title: { ar: 'أول فرق', en: 'First changes' },
      body: { ar: 'لو العلاج مناسب لبشرتك، المفروض تلاحظي بعض التحسن في الحبوب في الفترة دي.', en: 'If it suits your skin, you should notice some improvement in breakouts around now.' },
    },
    {
      icon: 'calendarCheck', period: { ar: 'من شهرين لـ 3 وأكتر', en: '2 to 3 months and beyond' },
      title: { ar: 'بشرة أصفى مع الاستمرار', en: 'Clearer with consistency' },
      body: { ar: 'صفاء البشرة ممكن ياخد من شهرين لتلاتة أو أكتر. لو مفيش تحسن، أو الحبوب كبيرة ومؤلمة، روحي لدكتور جلدية.', en: 'Clearing can take two to three months or longer. If nothing improves, or spots are deep and painful, see a dermatologist.' },
    },
  ],
  warning: {
    ar: 'لو ظهر تورم أو حساسية، بطّلي فوراً واطلبي مساعدة طبية. ولو التهيج شديد أو مستمر، وقّفيه واستشيري دكتور.',
    en: 'For swelling or an allergic reaction, stop at once and get medical help. If irritation is strong or does not settle, stop and ask a doctor.',
  },
  source: {
    ar: 'المواعيد من MedlinePlus وDermNet والأكاديمية الأمريكية للأمراض الجلدية عن علاجات الحبوب عموماً، مش دراسة على الغسول ده. ولأنه بيتشطف، ممكن تأثيره يكون أبطأ وأخف.',
    en: 'Timing from MedlinePlus, DermNet and the American Academy of Dermatology on acne treatment in general, not a study of this cleanser. Because it is rinsed off, it may act more slowly and mildly.',
  },
};

/**
 * Creator TikToks come from Safsafah's Google Drive folder "COSRX videos" and are copied into
 * /public, because Drive's player is slow and breaks on phones. They are vertical. We have not shown
 * their content to a reviewer: captions say only what they are. One video in the folder
 * (snowycollection) is left out because its on-screen text is in Burmese. YouTube reviews were
 * checked for embedding on 2026-12-20. None of these creators is a Safsafah customer, so no
 * caption may call them one.
 */
// No profile link for a handle TikTok did not resolve (checked 2026-12-26).
const tiktok = (handle: string, { linked = true } = {}): LandingVideoItem => ({
  kind: 'file',
  src: `/videos/cosrx-salicylic-acid-cleanser/${handle}.mp4`,
  poster: `/videos/posters/${handle}.jpg`,
  vertical: true,
  creator: `@${handle} · TikTok`,
  creatorUrl: linked ? `https://www.tiktok.com/@${handle}` : undefined,
  caption: { ar: 'تجربتها مع الغسول على تيك توك.', en: 'Their experience with the cleanser, from TikTok.' },
});

export const COSRX_CREATOR_VIDEOS: LandingVideoItem[] = [
  tiktok('emanemansour', { linked: false }),
  tiktok('adan_skincare'),
  tiktok('blushmangoo', { linked: false }),
  tiktok('iisisrasmy'),
  tiktok('ofelia_skincare'),
  tiktok('orangebeauty0'),
  tiktok('strongberrie'),
];

export const COSRX_VIDEOS: LandingVideoItem[] = [
  {
    kind: 'youtube',
    id: 'h94RDY3l8E0',
    title: 'Cosrx salicylic acid daily gentle cleanser Review',
    creator: 'Hebo miho',
    caption: { ar: 'ريفيو بالعربي عن الغسول.', en: 'A full review in Arabic.' },
  },
  {
    kind: 'youtube',
    id: 'vPyXzK2spGA',
    title: 'Cosrx salicylic acid daily gentle cleanser honest review | 3 months review',
    creator: 'Skincare Li',
    caption: { ar: 'تجربة 3 شهور مع الغسول (بالإنجليزي).', en: 'Three months with the cleanser.' },
  },
  {
    kind: 'youtube',
    id: 'RZIeLOliyuo',
    title: 'How to use COSRX Salicylic Acid Daily Gentle Cleanser',
    creator: 'Melissa Van Dijk',
    caption: { ar: 'إزاي تستخدميه خطوة بخطوة (بالإنجليزي).', en: 'How to use it, step by step.' },
  },
];

export const CREATOR_VIDEOS_COPY = {
  title: { ar: 'صنّاع محتوى جرّبوا الغسول', en: 'Creators try the cleanser' },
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
  title: { ar: 'خطوة يومية للمسام والحبوب', en: 'A daily step for pores and breakouts' },
  body: { ar: '150 مل، ساليسيليك 0.5%.', en: '150 ml. 0.5% salicylic acid.' },
};

export const COSRX_LANDING: LandingPageConfig<typeof COSRX_PRODUCT> = {
  product: COSRX_PRODUCT,
  path: '/landing/cosrx-salicylic-acid-cleanser',
  seo: {
    // The locale layout appends the store name.
    title: (isAr) => (isAr ? 'كوزركس غسول حمض الساليسيليك للحبوب 150 مل' : 'COSRX Salicylic Acid Daily Gentle Cleanser 150ml'),
    description: (isAr, offer) =>
      isAr
        ? `غسول كوزركس اليومي بحمض الساليسيليك${offerPriceText(offer, isAr)}. غسول رغوي كوري بـ 0.5% ساليسيليك لتنضيف المسام وتقليل الحبوب والرؤوس السوداء. الدفع عند الاستلام وتوصيل لكل المحافظات خلال 3 إلى 7 أيام.`
        : `COSRX Salicylic Acid Daily Gentle Cleanser${offerPriceText(offer, isAr)}. A Korean foaming cleanser with 0.5% salicylic acid for clearer pores, fewer breakouts and blackheads. Cash on delivery to every governorate in Egypt, 3 to 7 days.`,
    keywords: (isAr) =>
      isAr
        ? ['غسول كوزركس', 'كوزركس ساليسيليك', 'غسول حمض الساليسيليك', 'غسول للحبوب', 'غسول للبشرة الدهنية', 'سعر غسول كوزركس في مصر', 'cosrx salicylic acid cleanser']
        : ['cosrx salicylic acid cleanser', 'cosrx daily gentle cleanser', 'salicylic acid cleanser egypt', 'acne cleanser', 'oily skin cleanser', 'cosrx egypt'],
    fallbackImage: `${IMAGES}/tube.jpg`,
    imageType: 'image/jpeg',
  },
  schema: { brand: 'COSRX', sku: 'CSRX0002', mpn: 'CSRX0002' },
  breadcrumb: {
    category: { ar: 'العناية بالبشرة', en: 'Skincare' },
    schemaLabel: { ar: 'غسول كوزركس بحمض الساليسيليك', en: 'COSRX Salicylic Acid Cleanser' },
    label: { ar: 'غسول كوزركس بحمض الساليسيليك', en: 'COSRX Salicylic Acid Cleanser' },
  },
};
