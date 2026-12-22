import type { CSSProperties } from 'react';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
  type LandingProductContent,
} from '@/components/landing/types';
import type { LandingFitCheckContent } from '@/components/landing/sections/LandingFitCheck';
import type { LandingIngredientsContent } from '@/components/landing/sections/LandingIngredientsPanel';
import type { LandingSalesHeroCopy } from '@/components/landing/sections/LandingSalesHero';
import type { LandingUsageContent } from '@/components/landing/sections/LandingUsageSteps';
import type { LandingVideoItem } from '@/components/landing/sections/LandingVideos';
import { offerPriceText } from '@/lib/landing-offer';
import type { LandingPageConfig } from '@/lib/landing-seo';

const IMAGES = '/products/medicube-vita-c-pad';
const VIDEOS = '/videos/medicube-vita-c';

/** The packshot, for places too small for a wide photo: the sticky bar. */
export const packImage = (product: LandingProductContent) => product.images.find((i) => i.id === 'pack')!;

/**
 * The jar's gold and brown in place of the site's teal, inside this page only. Tailwind v4 colours
 * are CSS variables, so the shared price, form, FAQ and sticky bar follow along. 700 and up keep
 * white text above 4.5:1.
 */
export const AMBER_THEME = {
  '--color-teal-50': '#fdf8ec',
  '--color-teal-100': '#faeecb',
  '--color-teal-200': '#f3dc96',
  '--color-teal-300': '#e8c35a',
  '--color-teal-400': '#d5a42c',
  '--color-teal-500': '#b58516',
  '--color-teal-600': '#946a0f',
  '--color-teal-700': '#7a540c',
  '--color-teal-800': '#5c3f0c',
  '--color-teal-900': '#3b2a10',
} as CSSProperties;

const photo = (
  id: string,
  altAr: string,
  altEn: string,
  captionAr: string,
  captionEn: string,
) => ({ id, src: `${IMAGES}/${id}.jpg`, altAr, altEn, captionAr, captionEn, bare: true });

/**
 * Written content only. Price and stock come from the backend (product 386).
 *
 * Claims follow the catalog description, the jar and Medicube's own product page. The brand's
 * advert graphics with percentages and "7 days" promises are not used: they are its tests, not
 * ours. No reviews of our own yet.
 */
export const MEDICUBE_PRODUCT: LandingProductContent & { sku: string; brand: string } = {
  id: 386,
  sku: 'MDCB0026',
  brand: 'Medicube',
  slug: 'medicube-deep-vita-c-pad-70-pads',
  nameAr: 'ميديكيوب مسحات فيتامين سي لتفتيح البشرة 70 قطعة',
  nameEn: 'Medicube Deep Vita C Pad 70 Pads',
  taglineAr: 'مسحات تونر كورية بفيتامين سي ونياسيناميد للبشرة الباهتة وآثار الحبوب.',
  taglineEn: 'Korean toner pads with vitamin C and niacinamide for dull skin and post-acne marks.',
  size: '70 pads',
  rating: 0,
  ratingCount: 0,
  images: [
    photo('pack', 'علبة مسحات ميديكيوب ديب فيتا سي 70 قطعة', 'Medicube Deep Vita C Pad jar, 70 pads', 'العلبة: 70 مسحة، 150 جم', 'The jar: 70 pads, 150 g'),
    photo('jar-pads', 'مسحات فيتامين سي مرصوصة فوق العلبة', 'Vitamin C pads stacked on top of the jar', 'المسحات مشبعة بالإسنس', 'Pads soaked in essence'),
    photo('open', 'علبة المسحات مفتوحة ومسحة صفراء طالعة منها', 'Open jar with a pale yellow pad on top', 'غطاء بلمسة واحدة', 'One-touch lid'),
    photo('two-sides', 'وشّين المسحة: وش ناعم ووش منقوش', 'The two sides of the pad: smooth and embossed', 'وش ناعم ووش منقوش', 'A smooth side and an embossed side'),
    photo('texture', 'إيد بتعصر مسحة والإسنس نازل منها', 'A hand squeezing essence out of a pad', 'اللون الأصفر من خلاصة نبق البحر', 'The yellow comes from sea buckthorn'),
    photo('swipe', 'موديل بتمسح وشها بالمسحة', 'A model swiping a pad across her face', 'من صور ميديكيوب', 'From Medicube'),
    photo('vitamin-water', 'صورة ميديكيوب لماء الفيتامين في تركيبة المسحات', 'Medicube graphic about the vitamin water in the pads', 'من صور ميديكيوب', 'From Medicube'),
    photo('new-look', 'شكل العلبة القديم جنب الشكل الجديد', 'The old jar design next to the new one', 'العلبة اتغيّر شكلها: القديم والجديد', 'The jar was redesigned: old and new'),
    photo('old-pack', 'التصميم القديم لعلبة مسحات ديب فيتا سي', 'The previous design of the Deep Vita C Pad jar', 'التصميم القديم للعلبة', 'The previous jar design'),
  ],
  ingredients: [],
  reviews: [],
  highlightsAr: ['لإشراقة البشرة الباهتة', 'يساعد على تقليل مظهر البقع وآثار الحبوب', 'وشّين: تقشير خفيف وترطيب'],
  highlightsEn: ['Brightens dull skin', 'Helps fade the look of spots and post-acne marks', 'Two sides: gentle exfoliation and hydration'],
  safetyBadgesAr: ['بدون ألوان صناعية', 'غير كوميدوجينيك'],
  safetyBadgesEn: ['No artificial colour', 'Non-comedogenic'],
  faqs: [
    {
      id: 'results',
      category: 'results',
      questionAr: 'النتيجة بتبان بعد قد إيه؟',
      questionEn: 'How soon will I see a result?',
      answerAr: 'الترطيب واللمعة بيبانوا من أول استخدام عند ناس كتير، لكن البقع وآثار الحبوب بتاخد أسابيع من الاستخدام المنتظم مع واقي الشمس. النتيجة بتختلف من بشرة للتانية.',
      answerEn: 'Many people notice hydration and glow from the first use, but spots and post-acne marks take weeks of regular use with sunscreen. Results differ from skin to skin.',
    },
    {
      id: 'often',
      category: 'usage',
      questionAr: 'أستخدمها كام مرة؟',
      questionEn: 'How often should I use them?',
      answerAr: 'فيها أحماض مقشرة خفيفة، فابدئي مرتين أو تلاتة في الأسبوع. لو بشرتك مرتاحة، زوّدي لمرة في اليوم.',
      answerEn: 'They contain mild exfoliating acids, so start 2 or 3 times a week. If your skin is comfortable, move up to once a day.',
    },
    {
      id: 'sensitive',
      category: 'safety',
      questionAr: 'تنفع للبشرة الحساسة؟',
      questionEn: 'Are they okay for sensitive skin?',
      answerAr: 'خدي بالك: التركيبة فيها زيوت عطرية (زي السترونيلا) وأحماض خفيفة (جلوكونولاكتون ولاكتيك). لو بشرتك حساسة أو بتتحسس من العطور، جرّبيها على مساحة صغيرة الأول، ولو حسيتي بحرقان اغسلي وشك وبطّليها.',
      answerEn: 'Take care: the formula has essential oils (such as citronella) and mild acids (gluconolactone and lactic acid). If your skin is sensitive or reacts to fragrance, patch test first, and if it burns rinse it off and stop.',
    },
    {
      id: 'actives',
      category: 'usage',
      questionAr: 'ينفع مع الريتينول أو الأحماض التانية؟',
      questionEn: 'Can I use them with retinol or other acids?',
      answerAr: 'متستخدميهمش في نفس الوقت في الأول. خلي المسحات الصبح والريتينول أو المقشر بالليل في أيام مختلفة، وراقبي بشرتك.',
      answerEn: 'Not at the same moment at first. Use the pads in the morning and retinol or an exfoliant on separate nights, and watch how your skin responds.',
    },
    {
      id: 'pregnancy',
      category: 'safety',
      questionAr: 'ينفع مع الحمل أو الرضاعة؟',
      questionEn: 'Are they okay during pregnancy or breastfeeding?',
      answerAr: 'استشيري دكتورك قبل ما تضيفي أي منتج فعّال جديد في الحمل أو الرضاعة.',
      answerEn: 'Ask your doctor before adding any new active during pregnancy or breastfeeding.',
    },
    {
      id: 'packaging',
      category: 'safety',
      questionAr: 'ليه شكل العلبة مختلف في بعض الفيديوهات؟',
      questionEn: 'Why does the jar look different in some videos?',
      answerAr: 'ميديكيوب غيّرت تصميم العلبة لغطاء بلمسة واحدة، وبتقول إن العدد والمكونات زي ما هي. ممكن يوصلك أي تصميم منهم حسب الشحنة، والشكلين موجودين في الصور فوق.',
      answerEn: 'Medicube redesigned the jar with a one-touch lid and says the count and ingredients are unchanged. You may receive either design depending on the batch; both are in the photos above.',
    },
    {
      id: 'original',
      category: 'safety',
      questionAr: 'هل المنتج أصلي؟',
      questionEn: 'Is it original?',
      answerAr: 'أيوه. بنشتري كل براند من الوكيل الرسمي ليه في مصر.',
      answerEn: 'Yes. We buy every brand from its official distributor in Egypt.',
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
    ar: 'مسحات فيتامين سي لبشرة منوّرة ولون أكتر توحيد',
    en: 'Vitamin C pads for brighter, more even-looking skin',
  },
  lede: {
    ar: '70 مسحة كورية مشبعة بماء نبق البحر ومشتق فيتامين سي ونياسيناميد 2%. خطوة واحدة بعد الغسول بدل التونر.',
    en: '70 Korean pads soaked in sea buckthorn water, a vitamin C derivative and 2% niacinamide. One step after cleansing, in place of toner.',
  },
  points: [
    { ar: 'إشراقة للبشرة الباهتة والمجهدة', en: 'Brings glow back to dull, tired skin' },
    { ar: 'يساعد على تقليل مظهر البقع الغامقة وآثار الحبوب', en: 'Helps fade the look of dark spots and post-acne marks' },
    { ar: 'وش منقوش للتقشير الخفيف ووش ناعم للترطيب', en: 'Embossed side to exfoliate gently, smooth side to hydrate' },
  ],
  badgePrimary: { ar: 'للنضارة', en: 'Brightening' },
  badgeSecondary: { ar: '70 مسحة', en: '70 pads' },
  packaging: { ar: 'تغليف آمن', en: 'Packed securely' },
};

export const FIT_CONTENT: LandingFitCheckContent = {
  title: { ar: 'هل المسحات دي مناسبة لبشرتك؟', en: 'Are these pads right for your skin?' },
  goodTitle: { ar: 'مناسبة ليكي لو', en: 'A good fit if' },
  good: [
    { ar: 'بشرتك باهتة ومحتاجة نضارة', en: 'Your skin looks dull and needs a lift' },
    { ar: 'عندك آثار حبوب أو لون غير موحّد', en: 'You have post-acne marks or uneven tone' },
    { ar: 'عايزة فيتامين سي سهل من غير قطّارة', en: 'You want easy vitamin C without a dropper' },
    { ar: 'ملمس بشرتك خشن ومحتاج تقشير خفيف', en: 'Your texture is rough and could use gentle exfoliation' },
  ],
  badTitle: { ar: 'شوفي بدائل لو', en: 'Look elsewhere if' },
  bad: [
    { ar: 'بتتحسسي من العطور أو الزيوت العطرية', en: 'You react to fragrance or essential oils' },
    { ar: 'جلدك مجروح أو محروق من الشمس أو متهيج دلوقتي', en: 'Your skin is broken, sunburnt or irritated right now' },
    { ar: 'محتاجة علاج للكلف أو حب الشباب الشديد: ده محتاج دكتور جلدية', en: 'You need treatment for melasma or severe acne: that needs a dermatologist' },
    { ar: 'مش هتلتزمي بواقي الشمس', en: 'You will not wear sunscreen' },
  ],
};

export const INGREDIENTS_CONTENT: LandingIngredientsContent = {
  title: { ar: 'إيه اللي جواها؟', en: 'What is inside' },
  intro: {
    ar: 'أهم المكونات من القائمة المنشورة على موقع ميديكيوب، وشغلة كل واحد فيهم.',
    en: 'The key ingredients from the list on Medicube’s website, and what each one is for.',
  },
  items: [
    {
      name: { ar: 'Sea Buckthorn Water', en: 'Sea Buckthorn Water' },
      role: { ar: 'أول مكوّن', en: 'First ingredient' },
      body: { ar: 'ماء نبق البحر، غني بالفيتامينات، وهو سبب اللون الأصفر.', en: 'Rich in vitamins, and the reason for the yellow colour.' },
    },
    {
      name: { ar: '3-O-Ethyl Ascorbic Acid', en: '3-O-Ethyl Ascorbic Acid' },
      role: { ar: 'فيتامين سي', en: 'Vitamin C' },
      body: { ar: 'مشتق فيتامين سي ثابت، للإشراقة ومظهر البقع.', en: 'A stable vitamin C derivative, for radiance and the look of spots.' },
    },
    {
      name: { ar: 'Niacinamide 2%', en: 'Niacinamide 2%' },
      role: { ar: 'توحيد اللون', en: 'Evens tone' },
      body: { ar: 'فيتامين B3 بيساعد على توحيد اللون ودعم حاجز البشرة.', en: 'Vitamin B3 that helps even out tone and support the barrier.' },
    },
    {
      name: { ar: 'Gluconolactone + Lactic Acid', en: 'Gluconolactone + Lactic Acid' },
      role: { ar: 'تقشير لطيف', en: 'Gentle exfoliation' },
      body: { ar: 'أحماض خفيفة بتشيل الجلد الميت وتنعّم الملمس.', en: 'Mild acids that lift dead skin and smooth texture.' },
    },
    {
      name: { ar: 'Panthenol + Allantoin', en: 'Panthenol + Allantoin' },
      role: { ar: 'تهدئة', en: 'Soothing' },
      body: { ar: 'مكونات لطيفة بتهدّي البشرة.', en: 'Gentle ingredients that calm the skin.' },
    },
    {
      name: { ar: 'Sodium Hyaluronate', en: 'Sodium Hyaluronate' },
      role: { ar: 'ترطيب', en: 'Hydration' },
      body: { ar: 'شكل من الهيالورونيك بيسحب الميّة للبشرة.', en: 'A form of hyaluronic acid that draws water into the skin.' },
    },
  ],
  fullList: {
    summary: { ar: 'قائمة المكونات الكاملة', en: 'Full ingredient list' },
    text: 'Hippophae Rhamnoides Water, Water (Aqua), Methyl Gluceth-20, Methylpropanediol, Niacinamide, Glycereth-26, Methyl Gluceth-10, Polyglycerin-3, 1,2-Hexanediol, Gluconolactone, 3-O-Ethyl Ascorbic Acid, Ethylhexylglycerin, Cymbopogon Martini Oil, Cymbopogon Nardus (Citronella) Oil, Adenosine, Butylene Glycol, Disodium EDTA, Mentha Viridis (Spearmint) Extract, Lactobacillus/Lemon Peel Ferment Extract, Geraniol, Citronellol, Coptis Japonica Extract, Cucumis Melo (Melon) Seed Extract, Litsea Cubeba Fruit Oil, Pelargonium Graveolens Extract, Allantoin, Dipotassium Glycyrrhizate, Panthenol, Sodium Hyaluronate, Lactic Acid, Glucose, Beta-Glucan, Linalool, Hyaluronic Acid, Glycerin, Caprylic/Capric Triglyceride, Tocopherol, Cetyl Palmitate, Ubiquinone, Polysorbate 80, Sorbitan Stearate, Sodium Benzoate, Citric Acid, Hydrogenated Lecithin, Palmitoyl Tripeptide-5, Ergothioneine, Hesperidin, Palmitoyl Tetrapeptide-10',
    source: {
      ar: 'منقولة من موقع ميديكيوب الرسمي. التركيبة بتتغيّر أحياناً، فالمكتوب على العلبة اللي هتوصلك هو المرجع.',
      en: 'Copied from Medicube’s official website. Formulas change sometimes, so the jar you receive is the reference.',
    },
  },
};

export const USAGE_CONTENT: LandingUsageContent = {
  title: { ar: 'طريقة الاستخدام', en: 'How to use them' },
  steps: [
    { title: { ar: 'اغسلي وشك', en: 'Cleanse' }, body: { ar: 'غسول لطيف وجففي وشك.', en: 'Use a gentle cleanser and pat dry.' } },
    { title: { ar: 'امسحي بالمسحة', en: 'Swipe' }, body: { ar: 'امسحي من جوه لبرّه، وابعدي عن العين والشفايف.', en: 'Wipe from the centre outwards, away from eyes and lips.' } },
    { title: { ar: 'أو سيبيها ماسك', en: 'Or leave it on' }, body: { ar: 'حطيها على أماكن البقع من 5 لـ 10 دقايق.', en: 'Rest a pad on spots for 5 to 10 minutes.' } },
    { title: { ar: 'مرطب وواقي شمس', en: 'Moisturise and protect' }, body: { ar: 'ربّتي الباقي، وبعدين المرطب، وواقي الشمس الصبح.', en: 'Pat in the rest, moisturise, and wear sunscreen by day.' } },
  ],
  tipsTitle: { ar: 'خدي بالك', en: 'Good to know' },
  tips: [
    { ar: 'ابدئي مرتين أو تلاتة في الأسبوع قبل ما تخليها يومية.', en: 'Start 2 or 3 times a week before going daily.' },
    { ar: 'الوش المنقوش للتقشير، فمتدعكيش جامد.', en: 'The embossed side exfoliates, so do not scrub hard.' },
    { ar: 'اقفلي العلبة كويس بعد كل استخدام عشان المسحات متنشفش.', en: 'Close the lid well so the pads do not dry out.' },
  ],
};

/**
 * Creator TikToks, saved to /public on 22 December 2026 and credited with a link to the original
 * post. Picked for showing this pad in Arabic or English. `gifted` marks posts whose own text
 * says the brand sent the product or the creator is its ambassador. None of these creators is a
 * Safsafah customer, so no caption may call them one.
 */
const tiktok = (handle: string, videoId: string, ar: string, en: string): LandingVideoItem => ({
  kind: 'file',
  src: `${VIDEOS}/${handle}.mp4`,
  poster: `${VIDEOS}/${handle}.jpg`,
  vertical: true,
  creator: `@${handle} · TikTok`,
  creatorUrl: `https://www.tiktok.com/@${handle}/video/${videoId}`,
  caption: { ar, en },
});

export const ARAB_CREATOR_VIDEOS: LandingVideoItem[] = [
  tiktok('rehanmostafa20', '7622275514883001607', 'تجربة كاملة للمسحات، بالمصري.', 'A full try-on of the pads, in Egyptian Arabic.'),
  tiktok('weamdiariess', '7611005480483196168', 'المسحات في الروتين، مع شرح بالعربي.', 'The pads in a routine, with Arabic text.'),
  tiktok('noha_skin_care', '7640530509822446869', 'نظرة قريبة على المسحات، مع شرح بالعربي.', 'A close look at the pads, with Arabic text.'),
  tiktok('natalie.abdu', '7710951447847882004', 'الفرق بين مسحات ميديكيوب، ومنها فيتامين سي. بالعربي.', 'Medicube’s pads compared, this one included. In Arabic.'),
];

export const WORLD_CREATOR_VIDEOS: LandingVideoItem[] = [
  tiktok('angelamaytrix', '7406040622890568990', 'المسحات على الطبيعة (بالإنجليزي).', 'The pads in use.'),
  tiktok('sydneyyallisonn', '7491471369738276138', 'رأي في المسحات ولون البشرة (بالإنجليزي).', 'Thoughts on the pads and discoloration.'),
  tiktok('estheticallyjai', '7711341856180718861', 'المسحات في روتين الصبح (بالإنجليزي).', 'The pads in a morning routine.'),
  tiktok('nrlvfiqah_', '7376163772894825736', 'مراجعة بعد استخدام يومي (بالإنجليزي).', 'A review after daily use.'),
  tiktok('penelopefindsoutthat', '7368503985143139589', 'القوام وطريقة الاستخدام (بالإنجليزي).', 'Texture and how to use them.'),
  tiktok('thekimedit', '7379364618478570794', 'المسحات كماسك. المنتج هدية من ميديكيوب.', 'The pads as a mask. Gifted by Medicube.'),
  tiktok('kamilahhx', '7513675839284710712', 'اللمعة بعد المسحة. إعلان: المنتج هدية من ميديكيوب.', 'The glow after a swipe. Ad: gifted by Medicube.'),
];

/** Checked for embedding on 22 December 2026. `start` is where the pad comes up. */
export const MEDICUBE_VIDEOS: LandingVideoItem[] = [
  {
    kind: 'youtube',
    id: 'wLX1wtIaTG8',
    start: 26,
    title: 'MEDICUBE VITAMIN C SKINCARE REVIEW: My New Holy Grail Products',
    creator: 'Pharmacy&Makeup',
    caption: { ar: 'مراجعة خط فيتامين سي، وأوله المسحات (بالإنجليزي).', en: 'The vitamin C line, starting with the pads.' },
  },
  {
    kind: 'youtube',
    id: 'zizDIe5rs4s',
    start: 317,
    title: 'Brutally Rating Korean Toner Pads | KBeauty Trend | Toner Pads',
    creator: 'The Korean Energy',
    caption: { ar: 'تقييم صريح لمسحات كورية، ومنها دي (بالإنجليزي).', en: 'Korean toner pads rated, this one included.' },
  },
  {
    kind: 'youtube',
    id: 'eYoMAl7Qxoo',
    title: 'MediCube Deep Vita C Toner Pads Review: Brighter Skin?',
    creator: 'TheSavvyGirlie',
    caption: { ar: 'مراجعة قصيرة للمسحات (بالإنجليزي).', en: 'A short review of the pads.' },
  },
];

export const ARAB_VIDEOS_COPY = {
  title: { ar: 'صنّاع محتوى عرب جرّبوا المسحات', en: 'Arab creators try the pads' },
  note: {
    ar: 'فيديوهات من تيك توك، كل واحد باسم صاحبه ولينك الأصلي. الآراء بتاعتهم، والنتيجة بتختلف من بشرة لبشرة.',
    en: 'Videos from TikTok, each credited and linked to the original. The opinions are theirs, and results vary from skin to skin.',
  },
};

export const WORLD_VIDEOS_COPY = {
  title: { ar: 'ومن حوالين العالم', en: 'And from around the world' },
  note: {
    ar: 'صنّاع محتوى أجانب على تيك توك، مش عملاء صفصافة. اللي استلم المنتج هدية من البراند مكتوب تحت الفيديو.',
    en: 'TikTok creators, not Safsafah customers. Where the brand gifted the product, the caption says so.',
  },
};

export const VIDEOS_COPY = {
  title: { ar: 'مراجعات على يوتيوب', en: 'Reviews on YouTube' },
  note: {
    ar: 'صنّاع محتوى على يوتيوب، مش عملاء صفصافة. الفيديو بيبدأ من الجزء اللي عن المسحات.',
    en: 'YouTube creators, not Safsafah customers. Each video starts where the pads come up.',
  },
};

export const FINAL_COPY = {
  title: { ar: 'نضارة في مسحة واحدة', en: 'Glow in one swipe' },
  body: { ar: '70 مسحة بفيتامين سي ونياسيناميد.', en: '70 pads with vitamin C and niacinamide.' },
};

export const MEDICUBE_LANDING: LandingPageConfig<typeof MEDICUBE_PRODUCT> = {
  product: MEDICUBE_PRODUCT,
  path: '/landing/medicube-deep-vita-c-pad',
  seo: {
    // The locale layout appends the store name.
    title: (isAr) => (isAr ? 'ميديكيوب مسحات فيتامين سي ديب فيتا سي 70 قطعة' : 'Medicube Deep Vita C Pad 70 Pads'),
    description: (isAr, offer) =>
      isAr
        ? `مسحات ميديكيوب ديب فيتا سي${offerPriceText(offer, isAr)}. 70 مسحة كورية بفيتامين سي ونياسيناميد للبشرة الباهتة وآثار الحبوب. الدفع عند الاستلام وتوصيل لكل المحافظات خلال 3 إلى 7 أيام.`
        : `Medicube Deep Vita C Pad${offerPriceText(offer, isAr)}. 70 Korean pads with vitamin C and niacinamide for dull skin and post-acne marks. Cash on delivery to every governorate in Egypt, 3 to 7 days.`,
    keywords: (isAr) =>
      isAr
        ? ['ميديكيوب فيتامين سي', 'مسحات ميديكيوب', 'تونر باد فيتامين سي', 'مسحات فيتامين سي', 'ديب فيتا سي', 'سعر مسحات ميديكيوب في مصر', 'medicube vita c pad']
        : ['medicube deep vita c pad', 'medicube vitamin c pads', 'vitamin c toner pads egypt', 'korean toner pads', 'medicube egypt'],
    fallbackImage: `${IMAGES}/pack.jpg`,
    imageType: 'image/jpeg',
  },
  schema: { brand: 'Medicube', sku: 'MDCB0026', mpn: 'MDCB0026' },
  breadcrumb: {
    category: { ar: 'العناية بالبشرة', en: 'Skincare' },
    schemaLabel: { ar: 'ميديكيوب مسحات فيتامين سي', en: 'Medicube Deep Vita C Pad' },
    label: { ar: 'ميديكيوب مسحات فيتامين سي', en: 'Medicube Deep Vita C Pad' },
  },
};
