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

const IMAGES = '/products/cerave-moisturizing-cream';
const VIDEOS = '/videos/cerave-moisturizing-cream';

/** The packshot, for places too small for a wide photo: the sticky bar. */
export const packImage = (product: LandingProductContent) => product.images.find((i) => i.id === 'pack')!;

/**
 * CeraVe's blue in place of the site's teal, inside this page only. Tailwind v4 colours are CSS
 * variables, so the shared price, form, FAQ and sticky bar follow along. 700 and up keep white
 * text above 4.5:1.
 */
export const BLUE_THEME = {
  '--color-teal-50': '#eff7fd',
  '--color-teal-100': '#dbedfa',
  '--color-teal-200': '#b5daf4',
  '--color-teal-300': '#7fbeea',
  '--color-teal-400': '#439bda',
  '--color-teal-500': '#1b7ec4',
  '--color-teal-600': '#0f6cad',
  '--color-teal-700': '#0b5a93',
  '--color-teal-800': '#0b4775',
  '--color-teal-900': '#0c3457',
} as CSSProperties;

const photo = (
  id: string,
  altAr: string,
  altEn: string,
  captionAr: string,
  captionEn: string,
) => ({ id, src: `${IMAGES}/${id}.jpg`, altAr, altEn, captionAr, captionEn, bare: true });

/**
 * Written content only. Price and stock come from the backend (product 762). The catalog name says
 * 454 ml; the jar says 454 g (16 oz), which is what this page uses.
 *
 * Claims follow the catalog description, the jar and CeraVe's own pages, in modest words. The
 * brand's "80% in 1 hour" and "#1 recommended" adverts are not used. No reviews of our own yet.
 */
export const CERAVE_PRODUCT: LandingProductContent & { sku: string; brand: string } = {
  id: 762,
  sku: 'CERV0006',
  brand: 'CeraVe',
  slug: 'cerave-moisturising-cream-454',
  nameAr: 'سيرافي كريم مرطب للبشرة الجافة إلى الجافة جداً 454 جم',
  nameEn: 'CeraVe Moisturising Cream for Dry to Very Dry Skin 454g',
  taglineAr: 'كريم غني للوش والجسم بثلاثة سيراميدات وحمض الهيالورونيك، من غير عطر.',
  taglineEn: 'A rich face and body cream with three ceramides and hyaluronic acid, fragrance free.',
  size: '454 g',
  rating: 0,
  ratingCount: 0,
  images: [
    photo('pack', 'علبة كريم سيرافي المرطب 454 جم', 'CeraVe Moisturising Cream jar, 454 g', 'العلبة الكبيرة 454 جم', 'The big 454 g jar'),
    photo('front', 'وش علبة الكريم وحواليها مسحة كريم', 'Front of the jar with a swatch of cream', 'الوش الأمامي للعلبة', 'Front of the jar'),
    photo('back', 'ضهر العلبة وعليه المكونات وطريقة الاستخدام', 'Back of the jar with ingredients and directions', 'ضهر العلبة: المكونات', 'Back of the jar: ingredients'),
    photo('texture', 'مسحة من الكريم الأبيض', 'A swatch of the white cream', 'القوام: غني وكريمي', 'Texture: rich and creamy'),
    photo('on-skin', 'كريم مفرود على الكتف', 'Cream being spread on a shoulder', 'للوش والجسم', 'For face and body'),
    photo('technology', 'السيراميدات وتقنية MVE وحمض الهيالورونيك', 'Ceramides, MVE technology and hyaluronic acid', 'إيه اللي بيميزه', 'What it is built on'),
    photo('benefits', 'مميزات الكريم من سيرافي', 'CeraVe graphic listing the cream’s benefits', 'من صور سيرافي', 'From CeraVe'),
    photo('family', 'خالي من العطور ولا يسد المسام', 'Fragrance free and non-comedogenic', 'من غير عطر ومش بيسد المسام', 'Fragrance free, non-comedogenic'),
    photo('how-to', 'طريقة استخدام الكريم', 'How to apply the cream', 'طريقة الاستخدام', 'How to apply'),
    photo('routine', 'غسول ومرطب وواقي شمس للبشرة الجافة', 'Cleanser, moisturiser and sunscreen for dry skin', 'روتين البشرة الجافة (المنتج ده الكريم بس)', 'A dry skin routine (this offer is the cream only)'),
    photo('new-look', 'تصميم العلبة القديم جنب الجديد', 'The old jar design next to the new one', 'العلبة اتغيّر شكلها: القديم والجديد', 'The jar was redesigned: old and new'),
    photo('cream-lotion', 'كريم سيرافي جنب اللوشن', 'CeraVe cream next to the lotion', 'ده الكريم، مش اللوشن', 'This is the cream, not the lotion'),
  ],
  ingredients: [],
  reviews: [],
  highlightsAr: ['ترطيب غني للبشرة الجافة', 'يساعد على دعم حاجز البشرة', 'للوش والجسم والإيدين'],
  highlightsEn: ['Rich moisture for dry skin', 'Helps support the skin barrier', 'For face, body and hands'],
  safetyBadgesAr: ['بدون عطر', 'لا يسد المسام'],
  safetyBadgesEn: ['Fragrance free', 'Non-comedogenic'],
  faqs: [
    {
      id: 'results',
      category: 'results',
      questionAr: 'النتيجة بتبان بعد قد إيه؟',
      questionEn: 'How soon will I feel a difference?',
      answerAr: 'النعومة والترطيب بيتحسوا من أول استخدام عند ناس كتير، لكن القشف والجفاف الشديد محتاجين استخدام منتظم أيام أو أسابيع. النتيجة بتختلف من بشرة للتانية.',
      answerEn: 'Many people feel softness and moisture from the first use, but flaking and very dry patches need regular use over days or weeks. Results differ from skin to skin.',
    },
    {
      id: 'often',
      category: 'usage',
      questionAr: 'أستخدمه كام مرة؟',
      questionEn: 'How often should I use it?',
      answerAr: 'على حسب احتياجك. سيرافي بتقول حطيه بكمية وفيرة كل ما تحتاجي، وأفضل وقت بعد الغسيل أو الشاور.',
      answerEn: 'As often as you need. CeraVe says to apply it liberally whenever required; the best moment is after washing or showering.',
    },
    {
      id: 'oily',
      category: 'safety',
      questionAr: 'ينفع للبشرة الدهنية؟',
      questionEn: 'Is it good for oily skin?',
      answerAr: 'هو معمول للبشرة الجافة والجافة جداً، وقوامه تقيل. لو بشرة وشك دهنية ممكن تستخدميه للجسم، أو على الأماكن الناشفة بس.',
      answerEn: 'It is made for dry to very dry skin and the texture is rich. If your face is oily, keep it for your body or for dry patches only.',
    },
    {
      id: 'sensitive',
      category: 'safety',
      questionAr: 'ينفع للبشرة الحساسة؟',
      questionEn: 'Is it okay for sensitive skin?',
      answerAr: 'التركيبة من غير عطر وسيرافي بتقول إنه مناسب للبشرة الحساسة. مع كده جربيه على مساحة صغيرة الأول، ولو حصل تهيج وقفيه.',
      answerEn: 'The formula is fragrance free and CeraVe says it suits sensitive skin. Still, patch test first and stop if it irritates.',
    },
    {
      id: 'actives',
      category: 'usage',
      questionAr: 'ينفع مع الريتينول أو التريتينوين أو الأحماض؟',
      questionEn: 'Can I use it with retinol, tretinoin or acids?',
      answerAr: 'أيوه، ده مرطب مفيهوش أحماض مقشرة ولا ريتينول. ناس كتير بتحطه بعد المواد الفعالة عشان الجفاف.',
      answerEn: 'Yes. It is a moisturiser with no exfoliating acids or retinol, and many people layer it over actives against dryness.',
    },
    {
      id: 'pregnancy',
      category: 'safety',
      questionAr: 'ينفع مع الحمل أو الرضاعة؟',
      questionEn: 'Is it okay during pregnancy or breastfeeding?',
      answerAr: 'مفيهوش ريتينول، لكن استشيري دكتورك قبل أي منتج جديد في الحمل أو الرضاعة.',
      answerEn: 'It contains no retinol, but ask your doctor before any new product during pregnancy or breastfeeding.',
    },
    {
      id: 'packaging',
      category: 'safety',
      questionAr: 'ليه شكل العلبة أو الغطا مختلف في بعض الصور والفيديوهات؟',
      questionEn: 'Why do the jar or lid look different in some photos and videos?',
      answerAr: 'سيرافي غيّرت التصميم وبتقول إن التركيبة زي ما هي، وفيه كمان أحجام تانية ونسخ بمضخة ونسخ أمريكية مكتوب عليها كلام مختلف. اللي بتطلبيه هنا هو علبة الـ454 جم اللي في الصور فوق.',
      answerEn: 'CeraVe redesigned the jar and says the formula is the same. Some videos also show other sizes, pump versions or the US label. You are ordering the 454 g jar shown in the photos above.',
    },
    {
      id: 'original',
      category: 'safety',
      questionAr: 'هل المنتج أصلي؟',
      questionEn: 'Is it original?',
      answerAr: 'أيوه. بنشتري كل براند من الوكيل الرسمي ليه في مصر. وقت الاستلام بصي على العلبة وتاريخ الصلاحية، ولو فيه أي حاجة مش مظبوطة كلمينا.',
      answerEn: 'Yes. We buy every brand from its official distributor in Egypt. Check the jar and expiry date on delivery, and contact us if anything looks wrong.',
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
    ar: 'ترطيب غني للبشرة الجافة، من وشك لحد رجلك',
    en: 'Rich moisture for dry skin, from face to feet',
  },
  lede: {
    ar: 'علبة 454 جم من كريم سيرافي المرطب بثلاثة سيراميدات وحمض الهيالورونيك. من غير عطر، ومطوّر مع أطباء جلدية.',
    en: 'A 454 g jar of CeraVe Moisturising Cream with three ceramides and hyaluronic acid. Fragrance free, developed with dermatologists.',
  },
  points: [
    { ar: 'يساعد على دعم حاجز البشرة وتقليل الإحساس بالشد', en: 'Helps support the skin barrier and ease tightness' },
    { ar: 'للوش والجسم والإيدين', en: 'For face, body and hands' },
    { ar: 'من غير عطر ومش بيسد المسام', en: 'Fragrance free and non-comedogenic' },
  ],
  badgePrimary: { ar: 'للبشرة الجافة', en: 'Dry skin' },
  badgeSecondary: { ar: '454 جم', en: '454 g' },
  packaging: { ar: 'تغليف آمن', en: 'Packed securely' },
};

export const FIT_CONTENT: LandingFitCheckContent = {
  title: { ar: 'هل الكريم ده مناسب ليكي؟', en: 'Is this cream right for you?' },
  goodTitle: { ar: 'مناسب ليكي لو', en: 'A good fit if' },
  good: [
    { ar: 'بشرتك جافة أو جافة جداً', en: 'Your skin is dry or very dry' },
    { ar: 'بتعاني من قشف في الكوع والركب والإيدين', en: 'Your elbows, knees or hands get rough' },
    { ar: 'بشرتك ناشفة من الريتينول أو المقشرات', en: 'Retinol or exfoliants leave you dry' },
    { ar: 'عايزة مرطب واحد كبير للوش والجسم من غير عطر', en: 'You want one big fragrance-free jar for face and body' },
  ],
  badTitle: { ar: 'شوفي بدائل لو', en: 'Look elsewhere if' },
  bad: [
    { ar: 'بشرة وشك دهنية وعايزة حاجة خفيفة', en: 'Your face is oily and you want something light' },
    { ar: 'بتضايقك القوامات التقيلة', en: 'You dislike rich textures' },
    { ar: 'عايزة مرطب فيه واقي شمس', en: 'You want a moisturiser with sunscreen' },
    { ar: 'عندك التهاب أو إكزيما شديدة: ده محتاج دكتور جلدية', en: 'You have inflamed skin or severe eczema: see a dermatologist' },
  ],
};

export const INGREDIENTS_CONTENT: LandingIngredientsContent = {
  title: { ar: 'إيه اللي جواه؟', en: 'What is inside' },
  intro: {
    ar: 'أهم المكونات من القائمة المنشورة على موقع سيرافي، وشغلة كل واحد فيهم.',
    en: 'The key ingredients from the list on CeraVe’s website, and what each one is for.',
  },
  items: [
    {
      name: { ar: 'Ceramide NP, AP, EOP', en: 'Ceramide NP, AP, EOP' },
      role: { ar: '3 سيراميدات', en: '3 ceramides' },
      body: { ar: 'دهون شبه اللي في بشرتك، بتساعد على دعم الحاجز.', en: 'Lipids like those already in skin, which help support the barrier.' },
    },
    {
      name: { ar: 'Sodium Hyaluronate', en: 'Sodium Hyaluronate' },
      role: { ar: 'ترطيب', en: 'Hydration' },
      body: { ar: 'شكل من الهيالورونيك بيسحب الميّة للبشرة.', en: 'A form of hyaluronic acid that draws water into the skin.' },
    },
    {
      name: { ar: 'Glycerin', en: 'Glycerin' },
      role: { ar: 'تاني مكوّن', en: 'Second ingredient' },
      body: { ar: 'مرطب أساسي بيمسك الميّة في الجلد.', en: 'A workhorse humectant that holds water in the skin.' },
    },
    {
      name: { ar: 'Petrolatum + Dimethicone', en: 'Petrolatum + Dimethicone' },
      role: { ar: 'يحبس الترطيب', en: 'Seals moisture in' },
      body: { ar: 'بيعملوا طبقة بتقلل تبخّر الميّة.', en: 'Form a layer that slows water loss.' },
    },
    {
      name: { ar: 'Cholesterol + Phytosphingosine', en: 'Cholesterol + Phytosphingosine' },
      role: { ar: 'دعم الحاجز', en: 'Barrier support' },
      body: { ar: 'من مكونات الدهون الطبيعية في البشرة.', en: 'Among the skin’s natural lipid building blocks.' },
    },
    {
      name: { ar: 'MVE Technology', en: 'MVE Technology' },
      role: { ar: 'تقنية سيرافي', en: 'CeraVe technology' },
      body: { ar: 'سيرافي بتقول إنها بتطلّع المكونات على مدار الوقت.', en: 'CeraVe says it releases the ingredients gradually over time.' },
    },
  ],
  fullList: {
    summary: { ar: 'قائمة المكونات الكاملة', en: 'Full ingredient list' },
    text: 'Aqua / Water, Glycerin, Cetearyl Alcohol, Caprylic/Capric Triglyceride, Cetyl Alcohol, Ceteareth-20, Petrolatum, Potassium Phosphate, Ceramide NP, Ceramide AP, Ceramide EOP, Carbomer, Dimethicone, Behentrimonium Methosulfate, Sodium Lauroyl Lactylate, Sodium Hyaluronate, Cholesterol, Phenoxyethanol, Disodium EDTA, Dipotassium Phosphate, Tocopherol, Phytosphingosine, Xanthan Gum, Ethylhexylglycerin',
    source: {
      ar: 'منقولة من موقع سيرافي الرسمي. التركيبة بتتغيّر أحياناً، فالمكتوب على العلبة اللي هتوصلك هو المرجع.',
      en: 'Copied from CeraVe’s official website. Formulas change sometimes, so the jar you receive is the reference.',
    },
  },
};

export const USAGE_CONTENT: LandingUsageContent = {
  title: { ar: 'طريقة الاستخدام', en: 'How to use it' },
  steps: [
    { title: { ar: 'اغسلي بلطف', en: 'Cleanse gently' }, body: { ar: 'وشك أو جسمك بغسول لطيف.', en: 'Face or body, with a gentle cleanser.' } },
    { title: { ar: 'وهي لسه رطبة', en: 'While still damp' }, body: { ar: 'طبطبي بالفوطة وسيبي البشرة ندية شوية.', en: 'Pat dry and leave the skin slightly damp.' } },
    { title: { ar: 'وزّعي الكريم', en: 'Apply' }, body: { ar: 'كمية وفيرة على الأماكن الجافة.', en: 'Spread generously over dry areas.' } },
    { title: { ar: 'واقي الشمس الصبح', en: 'Sunscreen by day' }, body: { ar: 'الكريم مفيهوش حماية من الشمس.', en: 'The cream has no SPF.' } },
  ],
  tipsTitle: { ar: 'خدي بالك', en: 'Good to know' },
  tips: [
    { ar: 'للإيدين والكعوب الناشفة، حطي طبقة أتقل قبل النوم.', en: 'For rough hands and heels, use a thicker layer at bedtime.' },
    { ar: 'استخدمي معلقة نضيفة أو إيد نضيفة وإنتي بتاخدي من العلبة.', en: 'Scoop with clean hands or a clean spatula.' },
    { ar: 'اقفلي العلبة كويس بعد كل استخدام.', en: 'Close the lid well after each use.' },
  ],
};

/**
 * Creator TikToks, saved to /public on 22 December 2026 and credited with a link to the original
 * post. Picked for showing this cream in Arabic or English. Captions say where the post itself
 * declares a partnership or gift. None of these creators is a Safsafah customer, so no caption may
 * call them one.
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
  tiktok('droladama', '7591549633697008903', 'شرح الكريم والسيراميدات. إعلان بالشراكة مع سيرافي.', 'The cream and its ceramides, in Arabic. Paid partnership with CeraVe.'),
  tiktok('its.mays4', '7631661549744262421', 'الكريم على الوش، بالعربي. إعلان بالشراكة مع سيرافي.', 'The cream on the face, in Arabic. Ad with CeraVe.'),
  tiktok('ph_lutfi', '7601116168526777620', 'ليه السيراميدات التلاتة مهمة، من داخل صيدلية.', 'Why the three ceramides matter, from a pharmacy, in Arabic.'),
  tiktok('maluukss0', '7594972604406992135', 'تجربة الكريم على البشرة، بالمصري. منشور بهاشتاجات حملة سيرافي مصر.', 'Trying the cream, in Egyptian Arabic. Posted with CeraVe Egypt campaign tags.'),
  tiktok('sewargharz', '7623483315932531989', 'تجربة مع الجفاف. إعلان بالشراكة مع سيرافي.', 'On dry skin, in Arabic. Paid partnership with CeraVe.'),
  tiktok('noha_skin_care', '7642003625857928469', 'القوام عن قرب، مع شرح بالعربي.', 'The texture up close, with Arabic text.'),
];

export const WORLD_CREATOR_VIDEOS: LandingVideoItem[] = [
  tiktok('oritsetemisan', '7616249158025956630', 'تجربة الكريم لبشرة متضايقة من الجفاف (بالإنجليزي). بهاشتاج برنامج لوريال لصنّاع المحتوى.', 'Using it on dry, sensitive-feeling skin. Tagged with L’Oréal’s creator programme.'),
  tiktok('madihahere1', '7665587136170626321', 'للوش والجسم (بالإنجليزي). إعلان بالشراكة مع سيرافي.', 'Face and body. Ad with CeraVe.'),
  tiktok('draleksandrabrown', '7624886201647910157', 'دكتورة جلدية بتقارن بينه وبين سيتافيل (بالإنجليزي).', 'A dermatologist compares it with Cetaphil.'),
  tiktok('sravzie', '7609056149236616470', 'القوام والترطيب (بالإنجليزي). بهاشتاج برنامج لوريال.', 'Texture and moisture. Tagged with a L’Oréal programme.'),
  tiktok('itsalessandravie', '7721553682139041037', 'بعد الشاور (بالإنجليزي). إعلان بالشراكة مع سيرافي.', 'After the shower. Paid partnership with CeraVe.'),
  tiktok('katerynabeauty', '7610571230277586190', 'العلبة أم مضخة والأنبوبة. المنتج هدية من سيرافي.', 'The pump jar and the tube. Gifted by CeraVe.'),
  tiktok('marinanalha', '7470453843176819990', 'القوام عن قرب. المنشور مكتوب عليه إنه هدية.', 'The texture up close. The post is tagged as a gift.'),
];

/** Checked for embedding on 22 December 2026. `start` is where the cream comes up. */
export const CERAVE_VIDEOS: LandingVideoItem[] = [
  {
    kind: 'youtube',
    id: 'yIeSKLbmxP4',
    title: 'Cerave moisturizer review ريفيو مفصل عن كريم الترطيب من سيرافي',
    creator: 'Dr. Pupa (Heba Wanas)',
    caption: { ar: 'ريفيو مفصل بالمصري بعد تجربة طويلة.', en: 'A detailed review in Egyptian Arabic after long use.' },
  },
  {
    kind: 'youtube',
    id: 'SIZ7z82Ists',
    title: 'Cerave moisturizing cream تجربة كريم سيرافي للبشرة الجافة',
    creator: 'Ri views',
    caption: { ar: 'تجربة قصيرة وصريحة، بالمصري.', en: 'A short, frank take in Egyptian Arabic.' },
  },
  {
    kind: 'youtube',
    id: 'MsHzqoouPPY',
    title: 'كريم سيرافي الازرق لترطيب البشره Cerave moustirizing cream',
    creator: 'Rose Rose',
    caption: { ar: 'الكريم وقوامه وأماكن استخدامه، بالعربي.', en: 'The cream, its texture and where to use it, in Arabic.' },
  },
  {
    kind: 'youtube',
    id: '6x505A7Bj2U',
    start: 265,
    title: 'Which is the best CeraVe moisturizer for you?',
    creator: 'cathy on skincare',
    caption: { ar: 'مقارنة مرطبات سيرافي، من جزء الكريم (بالإنجليزي).', en: 'CeraVe moisturisers compared, starting at the cream.' },
  },
  {
    kind: 'youtube',
    id: 'DrECEyooQ_s',
    title: 'Here is what you don’t know about CeraVe Moisturizing Cream',
    creator: 'Zulayla',
    caption: { ar: 'المكونات والتجربة على الوش والجسم (بالإنجليزي).', en: 'Ingredients, then face and body.' },
  },
  {
    kind: 'youtube',
    id: 'p9nRvP8YjRg',
    title: 'What do I think of CeraVe Moisturizing Cream?',
    creator: 'veryANNEusual',
    caption: { ar: 'رأي بعد استخدام (بالإنجليزي).', en: 'Thoughts after using it.' },
  },
];

export const ARAB_VIDEOS_COPY = {
  title: { ar: 'صنّاع محتوى عرب جرّبوا الكريم', en: 'Arab creators try the cream' },
  note: {
    ar: 'فيديوهات من تيك توك، كل واحد باسم صاحبه ولينك الأصلي، واللي منها إعلان مكتوب تحته. مش عملاء صفصافة، والنتيجة بتختلف من بشرة لبشرة.',
    en: 'Videos from TikTok, each credited and linked to the original, with ads marked. These are not Safsafah customers, and results vary.',
  },
};

export const WORLD_VIDEOS_COPY = {
  title: { ar: 'ومن حوالين العالم', en: 'And from around the world' },
  note: {
    ar: 'صنّاع محتوى أجانب على تيك توك، مش عملاء صفصافة. الإعلانات والهدايا مكتوبة تحت الفيديو.',
    en: 'TikTok creators, not Safsafah customers. Ads and gifts are marked under each video.',
  },
};

export const VIDEOS_COPY = {
  title: { ar: 'مراجعات على يوتيوب', en: 'Reviews on YouTube' },
  note: {
    ar: 'صنّاع محتوى على يوتيوب، مش عملاء صفصافة. بعض الفيديوهات على حجم أصغر من نفس الكريم.',
    en: 'YouTube creators, not Safsafah customers. Some show a smaller size of the same cream.',
  },
};

export const FINAL_COPY = {
  title: { ar: 'بشرتك تستاهل ترطيب يكفّي', en: 'Enough moisture to last' },
  body: { ar: '454 جم بثلاثة سيراميدات وحمض الهيالورونيك.', en: '454 g with three ceramides and hyaluronic acid.' },
};

export const CERAVE_LANDING: LandingPageConfig<typeof CERAVE_PRODUCT> = {
  product: CERAVE_PRODUCT,
  path: '/landing/cerave-moisturizing-cream',
  seo: {
    // The locale layout appends the store name.
    title: (isAr) => (isAr ? 'كريم سيرافي المرطب للبشرة الجافة 454 جم' : 'CeraVe Moisturising Cream 454g'),
    description: (isAr, offer) =>
      isAr
        ? `كريم سيرافي المرطب 454 جم${offerPriceText(offer, isAr)}. بثلاثة سيراميدات وحمض الهيالورونيك للبشرة الجافة، من غير عطر. الدفع عند الاستلام وتوصيل لكل المحافظات خلال 3 إلى 7 أيام.`
        : `CeraVe Moisturising Cream 454g${offerPriceText(offer, isAr)}. Three ceramides and hyaluronic acid for dry skin, fragrance free. Cash on delivery to every governorate in Egypt, 3 to 7 days.`,
    keywords: (isAr) =>
      isAr
        ? ['كريم سيرافي', 'كريم سيرافي 454', 'سيرافي المرطب', 'مرطب للبشرة الجافة', 'سعر كريم سيرافي في مصر', 'cerave moisturizing cream']
        : ['cerave moisturising cream', 'cerave moisturizing cream 454g', 'cerave egypt', 'dry skin cream egypt', 'ceramide cream'],
    fallbackImage: `${IMAGES}/pack.jpg`,
    imageType: 'image/jpeg',
  },
  schema: { brand: 'CeraVe', sku: 'CERV0006', mpn: 'CERV0006' },
  breadcrumb: {
    category: { ar: 'العناية بالبشرة', en: 'Skincare' },
    schemaLabel: { ar: 'كريم سيرافي المرطب', en: 'CeraVe Moisturising Cream' },
    label: { ar: 'كريم سيرافي المرطب', en: 'CeraVe Moisturising Cream' },
  },
};
