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

const IMAGES = '/products/bioderma-sebium-hydra';
const VIDEOS = '/videos/bioderma-sebium-hydra';

/** The packshot, for places too small for a wide photo: the sticky bar. */
export const packImage = (product: LandingProductContent) => product.images.find((i) => i.id === 'pack')!;

/**
 * The box's green in place of the site's teal, inside this page only. 700 and up keep white text
 * above 4.5:1.
 */
export const GREEN_THEME = {
  '--color-teal-50': '#ecfdf5',
  '--color-teal-100': '#d1fae5',
  '--color-teal-200': '#a7f3d0',
  '--color-teal-300': '#6ee7b7',
  '--color-teal-400': '#34d399',
  '--color-teal-500': '#10b981',
  '--color-teal-600': '#059669',
  '--color-teal-700': '#047857',
  '--color-teal-800': '#065f46',
  '--color-teal-900': '#064e3b',
} as CSSProperties;

const photo = (
  id: string,
  altAr: string,
  altEn: string,
  captionAr: string,
  captionEn: string,
) => ({ id, src: `${IMAGES}/${id}.jpg`, altAr, altEn, captionAr, captionEn, bare: true });

/**
 * Written content only. Price and stock come from the backend (product 573).
 *
 * Claims follow the catalog description, the box and Bioderma's own product page
 * (bioderma.ca/en/all-products/sebium/hydra). Its study percentages are not repeated here. No
 * reviews of our own yet.
 */
export const BIODERMA_PRODUCT: LandingProductContent & { sku: string; brand: string } = {
  id: 573,
  sku: 'BIOD0001',
  brand: 'Bioderma',
  slug: 'bioderma-sebium-ultra-hydra-compensateur-moisturizing-cream-white-40ml',
  nameAr: 'بيوديرما سبيوم هيدرا كريم مرطب معوّض 40 مل',
  nameEn: 'Bioderma Sébium Hydra Compensating Moisturiser 40 ml',
  taglineAr: 'مرطب للبشرة الدهنية والمعرضة للحبوب اللي نشفت من العلاج.',
  taglineEn: 'A moisturiser for oily, acne-prone skin dried out by treatment.',
  size: '40 ml',
  rating: 0,
  ratingCount: 0,
  images: [
    photo('pack', 'علبة وأنبوبة بيوديرما سبيوم هيدرا 40 مل', 'Bioderma Sébium Hydra 40 ml tube and box', 'العلبة والأنبوبة: 40 مل', 'Box and tube: 40 ml'),
    photo('tube', 'أنبوبة كريم بيوديرما سبيوم هيدرا', 'The Bioderma Sébium Hydra tube', 'الأنبوبة', 'The tube'),
    photo('with-cleanser', 'كريم سبيوم هيدرا جنب غسول سبيوم', 'Sébium Hydra next to the Sébium foaming gel', 'جنب غسول سبيوم (الغسول مش ضمن الطلب)', 'Beside the Sébium gel (gel not included)'),
    photo('new-look', 'شكل الأنبوبة القديم جنب الشكل الجديد', 'The old tube design next to the new one', 'نفس المنتج بشكل جديد', 'Same product, new look'),
    photo('back', 'ضهر أنبوبة سبيوم هيدرا وعليها طريقة الاستخدام', 'Back of the tube with directions', 'ضهر الأنبوبة', 'Back of the tube'),
    photo('glycerin', 'صورة بيوديرما عن الجلسرين', 'Bioderma graphic about glycerin', 'من صور بيوديرما', 'From Bioderma'),
  ],
  ingredients: [],
  reviews: [],
  highlightsAr: ['يعوّض جفاف علاج الحبوب', 'يقلل الإحساس بالشد ويهدّي', 'غير كوميدوجينيك'],
  highlightsEn: ['Makes up for dryness from acne treatment', 'Eases tightness and soothes', 'Non-comedogenic'],
  safetyBadgesAr: ['غير كوميدوجينيك', 'ينفع تحت المكياج'],
  safetyBadgesEn: ['Non-comedogenic', 'Works under makeup'],
  faqs: [
    {
      id: 'results',
      category: 'results',
      questionAr: 'النتيجة بتبان بعد قد إيه؟',
      questionEn: 'How soon will I see a result?',
      answerAr: 'الترطيب وراحة البشرة من الشد بيتحسوا من أول استخدام عند ناس كتير، لكن راحة البشرة المتضررة من علاج الحبوب بتحتاج استخدام منتظم. النتيجة بتختلف من بشرة للتانية.',
      answerEn: 'Many people feel hydration and less tightness from the first use, but skin dried out by acne treatment takes regular use to settle. Results differ from skin to skin.',
    },
    {
      id: 'often',
      category: 'usage',
      questionAr: 'أستخدمه كام مرة؟',
      questionEn: 'How often should I use it?',
      answerAr: 'مرة أو مرتين في اليوم على بشرة نضيفة، وينفع تحت المكياج. بالنهار حطي واقي شمس بعده.',
      answerEn: 'Once or twice a day on clean skin, and it works under makeup. By day, follow with sunscreen.',
    },
    {
      id: 'acne',
      category: 'usage',
      questionAr: 'هل هو علاج للحبوب؟',
      questionEn: 'Does it treat acne?',
      answerAr: 'لأ. ده مرطب معمول للبشرة المعرضة للحبوب اللي نشفت من علاجها (زي الأيزوتريتينوين أو الكريمات المقشرة). مش بديل للعلاج، وكمّلي على اللي الدكتور كاتبه.',
      answerEn: 'No. It is a moisturiser for acne-prone skin dried out by treatment (such as isotretinoin or exfoliating creams). It does not replace treatment, so keep using what your doctor prescribed.',
    },
    {
      id: 'oily',
      category: 'safety',
      questionAr: 'بشرتي دهنية، هيزوّد الدهون أو الحبوب؟',
      questionEn: 'My skin is oily. Will it make it greasier or break me out?',
      answerAr: 'بيوديرما بتقول إنه غير كوميدوجينيك، وناس كتير بشرتهم دهنية مدحوه. بس فيه زيت معدني، وبعض المشترين على نون قالوا إنه حسّوه تقيل أو طلّع لهم حبوب. لو مش على علاج مجفف، ممكن يبقى أغنى من احتياجك.',
      answerEn: 'Bioderma says it is non-comedogenic, and many oily-skinned buyers praise it. It does contain mineral oil, though, and some Noon buyers found it heavy or broke out. If you are not on a drying treatment, it may be richer than you need.',
    },
    {
      id: 'sensitive',
      category: 'safety',
      questionAr: 'تنفع للبشرة الحساسة؟',
      questionEn: 'Is it okay for sensitive skin?',
      answerAr: 'فيه مكونات مهدئة زي الألانتوين وحمض الجليسيريتينيك، لكن فيه عطر. لو بشرتك بتتحسس من العطور، جرّبيه على مساحة صغيرة الأول.',
      answerEn: 'It has soothing ingredients such as allantoin and glycyrrhetinic acid, but it also contains fragrance. If your skin reacts to fragrance, patch test first.',
    },
    {
      id: 'pregnancy',
      category: 'safety',
      questionAr: 'ينفع مع الحمل أو الرضاعة؟',
      questionEn: 'Is it okay during pregnancy or breastfeeding?',
      answerAr: 'استشيري دكتورك قبل ما تضيفي أي منتج جديد في الحمل أو الرضاعة.',
      answerEn: 'Ask your doctor before adding any new product during pregnancy or breastfeeding.',
    },
    {
      id: 'packaging',
      category: 'safety',
      questionAr: 'ليه العبوة شكلها مختلف في بعض الفيديوهات؟',
      questionEn: 'Why does the tube look different in some videos?',
      answerAr: 'بيوديرما غيّرت شكل العبوة، من الدايرة الخضرا القديمة للتصميم الأبيض الجديد. الشكلين موجودين في الصور فوق، وممكن يوصلك أي واحد منهم حسب الشحنة.',
      answerEn: 'Bioderma redesigned the tube, from the old green circle to the new white design. Both are in the photos above, and you may receive either depending on the batch.',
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
  headline: { ar: 'بشرتك دهنية بس ناشفة من علاج الحبوب؟', en: 'Oily skin, but dry from acne treatment?' },
  lede: { ar: 'بيوديرما سبيوم هيدرا: كريم مرطب معوّض 40 مل بالجلسرين والسيراميد، بيرجّع للبشرة راحتها من غير ما يسد المسام.', en: 'Bioderma Sébium Hydra: a 40 ml compensating moisturiser with glycerin and a ceramide, to bring comfort back without clogging pores.' },
  points: [
    { ar: 'ترطيب لمدة 48 ساعة حسب بيوديرما', en: '48-hour hydration, according to Bioderma' },
    { ar: 'يقلل الإحساس بالشد والحرقان من الجفاف', en: 'Eases the tight, uncomfortable feeling of dryness' },
    { ar: 'للبشرة المعرضة للحبوب أثناء العلاج', en: 'Made for acne-prone skin during treatment' },
  ],
  badgePrimary: { ar: 'ترطيب 48 ساعة', en: '48h hydration' },
  badgeSecondary: { ar: '40 مل', en: '40 ml' },
  packaging: { ar: 'تغليف آمن', en: 'Packed securely' },
};

export const FIT_CONTENT: LandingFitCheckContent = {
  title: { ar: 'هل الكريم ده مناسب لبشرتك؟', en: 'Is this cream right for your skin?' },
  goodTitle: { ar: 'مناسب ليكي لو', en: 'A good fit if' },
  good: [
    { ar: 'بتستخدمي علاج حبوب بينشّف البشرة', en: 'You use an acne treatment that dries your skin' },
    { ar: 'بشرتك دهنية أو مختلطة وحاسة بشد وقشور', en: 'Your oily or combination skin feels tight or flaky' },
    { ar: 'عايزة مرطب تحت المكياج أو واقي الشمس', en: 'You want a moisturiser under makeup or sunscreen' },
  ],
  badTitle: { ar: 'شوفي بدائل لو', en: 'Look elsewhere if' },
  bad: [
    { ar: 'عايزة منتج يعالج الحبوب نفسها', en: 'You want something that treats acne itself' },
    { ar: 'بشرتك دهنية جداً ومش جافة وبتحبي القوام المائي', en: 'Your skin is very oily, not dry, and you like watery textures' },
    { ar: 'بتتحسسي من العطور', en: 'You react to fragrance' },
  ],
};

export const INGREDIENTS_CONTENT: LandingIngredientsContent = {
  title: { ar: 'إيه اللي جواه؟', en: 'What is inside' },
  intro: { ar: 'أهم المكونات من القائمة المنشورة على موقع بيوديرما، وشغلة كل واحد فيهم.', en: 'The key ingredients from the list on Bioderma’s website, and what each one is for.' },
  items: [
    {
      name: { ar: 'Glycerin', en: 'Glycerin' },
      role: { ar: 'ترطيب', en: 'Hydration' },
      body: { ar: 'بيسحب الميّة للطبقات السطحية ويساعد يحافظ عليها.', en: 'Draws water into the surface layers and helps keep it there.' },
    },
    {
      name: { ar: 'Ceramide NP', en: 'Ceramide NP' },
      role: { ar: 'حاجز البشرة', en: 'Barrier' },
      body: { ar: 'سيراميد بيدعم حاجز البشرة.', en: 'A ceramide that supports the skin barrier.' },
    },
    {
      name: { ar: 'Glycyrrhetinic Acid (Enoxolone)', en: 'Glycyrrhetinic Acid (Enoxolone)' },
      role: { ar: 'تهدئة', en: 'Soothing' },
      body: { ar: 'مستخلص من العرقسوس بيساعد على تهدئة البشرة ومظهر الاحمرار.', en: 'Derived from liquorice, to soothe skin and the look of redness.' },
    },
    {
      name: { ar: 'Allantoin', en: 'Allantoin' },
      role: { ar: 'راحة', en: 'Comfort' },
      body: { ar: 'مكوّن لطيف بيهدّي البشرة.', en: 'A gentle ingredient that calms the skin.' },
    },
    {
      name: { ar: 'Fluidactiv™', en: 'Fluidactiv™' },
      role: { ar: 'تقنية بيوديرما', en: 'Bioderma complex' },
      body: { ar: 'مركّب بيوديرما المسجّل، وبتقول إنه بيساعد يمنع انسداد المسام.', en: 'Bioderma’s patented complex, which it says helps keep pores from clogging.' },
    },
  ],
  fullList: {
    summary: { ar: 'قائمة المكونات الكاملة', en: 'Full ingredient list' },
    text: 'Aqua/Water/Eau, Glycerin, Paraffinum Liquidum (Mineral Oil), Ethylhexyl Palmitate, Dipropylene Glycol, Xylitol, Bis-PEG/PPG-16/16 PEG/PPG-16/16 Dimethicone, Sodium Acrylate/Sodium Acryloyldimethyl Taurate Copolymer, Isohexadecane, Glycyrrhetinic Acid, Tocopheryl Acetate, Caprylic/Capric Triglyceride, Polysorbate 80, Disodium EDTA, Allantoin, Fructooligosaccharides, Mannitol, Sorbitan Oleate, Propylene Glycol, Cetrimonium Bromide, Ceramide NP, Fragrance (Parfum), Rhamnose, Ginkgo Biloba Leaf Extract, Propyl Gallate, Pentaerythrityl Tetra-di-t-butyl Hydroxyhydrocinnamate, Triisopropanolamine, Laminaria Ochroleuca Extract. [BI217]',
    source: { ar: 'منقولة من موقع بيوديرما الرسمي (كندا). التركيبة بتتغيّر أحياناً، فالمكتوب على العلبة اللي هتوصلك هو المرجع.', en: 'Copied from Bioderma’s official website (Canada). Formulas change sometimes, so the box you receive is the reference.' },
  },
};

export const USAGE_CONTENT: LandingUsageContent = {
  title: { ar: 'طريقة الاستخدام', en: 'How to use it' },
  steps: [
    { title: { ar: 'اغسلي وشك', en: 'Cleanse' }, body: { ar: 'غسول لطيف وجففي وشك.', en: 'Use a gentle cleanser and pat dry.' } },
    { title: { ar: 'العلاج', en: 'Treatment' }, body: { ar: 'لو ليكي كريم علاج، اتبعي ترتيب الدكتور.', en: 'If you have a treatment cream, follow your doctor’s order.' } },
    { title: { ar: 'رطّبي', en: 'Moisturise' }, body: { ar: 'دلّكي كمية صغيرة لحد ما تتشرب، مرة أو مرتين في اليوم.', en: 'Massage in a small amount until absorbed, once or twice a day.' } },
    { title: { ar: 'واقي شمس', en: 'Protect' }, body: { ar: 'الصبح، حطي واقي الشمس بعده.', en: 'In the morning, follow with sunscreen.' } },
  ],
  tipsTitle: { ar: 'خدي بالك', en: 'Good to know' },
  tips: [
    { ar: 'الكمية الصغيرة بتكفي الوش كله.', en: 'A small amount covers the whole face.' },
    { ar: 'لو التهيج زاد أو استمر، وقّفي واسألي دكتورك.', en: 'If irritation grows or persists, stop and ask your doctor.' },
  ],
};

/**
 * Creator TikToks, saved to /public on 22 December 2026 and credited with a link to the original
 * post. Picked for showing this cream in Arabic or English. None of these creators is a Safsafah
 * customer, so no caption may call them one.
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
  tiktok('basmalaselfcare', '7626127185555803413', 'ريفيو مفصّل بالمصري بعد الاستخدام.', 'A detailed review in Egyptian Arabic.'),
  tiktok('dr.nadakhalil21', '7589323309486034196', 'يناسب مين ومايناسبش مين من مرطبات «هيدرا». بالمصري.', 'Who “Hydra” moisturisers suit and who they do not. In Egyptian Arabic.'),
  tiktok('teemy.care', '7571142909098003732', 'تجربة مع الكريم، بالكلام العربي على الفيديو.', 'A first-hand try, with Arabic text.'),
  tiktok('mennaehab336', '7188176316288535814', 'من ترشيحات مرطبات البشرة الدهنية، وهو منهم. بالعربي.', 'One of the picks for oily-skin moisturisers. In Arabic.'),
  tiktok('skinwithsalma', '7693228471010495764', 'العبوة الجديدة، مع شرح بالعربي.', 'The new tube, with Arabic text.'),
];

export const WORLD_CREATOR_VIDEOS: LandingVideoItem[] = [
  tiktok('isobelstanbridge', '7721707117891030305', 'تجربة مع بشرة جافة ومعرضة للحبوب (بالإنجليزي).', 'Experience with dry, acne-prone skin.'),
  tiktok('reshakarki11', '7693103447343648021', 'الكريم على الوش خطوة بخطوة (بالإنجليزي).', 'The cream applied step by step.'),
  tiktok('lilyugc', '7372997757029731592', 'لقطات قريبة للقوام. صانعة محتوى إعلاني (UGC).', 'Close-ups of the texture, from a UGC (ad content) creator.'),
];

/** Checked for embedding on 22 December 2026. `start` is where the cream comes up. */
export const BIODERMA_VIDEOS: LandingVideoItem[] = [
  {
    kind: 'youtube',
    id: 'n4d8dCTgpDA',
    title: 'بيوديرما سيبيوم هايدرا كريم مرطب للبشرة الدهنية وتجربتي معاه',
    creator: 'لبنى المدبرة',
    caption: { ar: 'تجربة شخصية بالمصري.', en: 'A personal review in Egyptian Arabic.' },
  },
  {
    kind: 'youtube',
    id: 'XqFXwJ8TM4A',
    title: 'بيوديرما للترطيب أي نوع كريم مناسب للاستخدام اليومي',
    creator: 'دكتور صيدلي طارق عبدالله',
    caption: { ar: 'صيدلي بيشرح إمتى تختاره: لما علاج الحبوب ينشّف البشرة. بالعربي.', en: 'A pharmacist on when to choose it: when acne treatment dries the skin. In Arabic.' },
  },
  {
    kind: 'youtube',
    id: 'pmyOrBKUMBQ',
    title: 'Bioderma Sebium Hydra Moisturiser Review',
    creator: 'Isha Gupta',
    caption: { ar: 'العبوة الجديدة والقوام (بالإنجليزي).', en: 'The new tube and its texture.' },
  },
  {
    kind: 'youtube',
    id: 'RKjKDj9plaI',
    start: 550,
    title: 'Bioderma Sebium for Oily/Acne-Prone Skin - Science and Overview (AD)',
    creator: 'Lab Muffin Beauty Science',
    caption: { ar: 'إعلان برعاية بيوديرما: شرح علمي لخط سبيوم (بالإنجليزي).', en: 'Ad sponsored by Bioderma: the science of the Sébium line.' },
  },
];

export const ARAB_VIDEOS_COPY = {
  title: { ar: 'صنّاع محتوى عرب جرّبوا الكريم', en: 'Arab creators try the cream' },
  note: { ar: 'فيديوهات من تيك توك، كل واحد باسم صاحبه ولينك الأصلي. الآراء بتاعتهم، والنتيجة بتختلف من بشرة لبشرة.', en: 'Videos from TikTok, each credited and linked to the original. The opinions are theirs, and results vary from skin to skin.' },
};

export const WORLD_VIDEOS_COPY = {
  title: { ar: 'ومن حوالين العالم', en: 'And from around the world' },
  note: { ar: 'صنّاع محتوى أجانب على تيك توك، مش عملاء صفصافة.', en: 'TikTok creators, not Safsafah customers.' },
};

export const VIDEOS_COPY = {
  title: { ar: 'مراجعات على يوتيوب', en: 'Reviews on YouTube' },
  note: { ar: 'صنّاع محتوى على يوتيوب، مش عملاء صفصافة.', en: 'YouTube creators, not Safsafah customers.' },
};

export const FINAL_COPY = {
  title: { ar: 'راحة لبشرتك أثناء العلاج', en: 'Comfort for skin under treatment' },
  body: { ar: '40 مل من بيوديرما سبيوم هيدرا.', en: '40 ml of Bioderma Sébium Hydra.' },
};

export const BIODERMA_LANDING: LandingPageConfig<typeof BIODERMA_PRODUCT> = {
  product: BIODERMA_PRODUCT,
  path: '/landing/bioderma-sebium-hydra',
  seo: {
    // The locale layout appends the store name.
    title: (isAr) => (isAr ? 'بيوديرما سبيوم هيدرا كريم مرطب 40 مل' : 'Bioderma Sébium Hydra Moisturiser 40 ml'),
    description: (isAr, offer) =>
      isAr
        ? `بيوديرما سبيوم هيدرا 40 مل${offerPriceText(offer, isAr)}. مرطب للبشرة الدهنية والمعرضة للحبوب اللي نشفت من العلاج. الدفع عند الاستلام وتوصيل لكل المحافظات خلال 3 إلى 7 أيام.`
        : `Bioderma Sébium Hydra 40 ml${offerPriceText(offer, isAr)}. A moisturiser for acne-prone skin dried out by treatment. Cash on delivery to every governorate in Egypt, 3 to 7 days.`,
    keywords: (isAr) =>
      isAr
        ? ['بيوديرما سبيوم هيدرا', 'مرطب بيوديرما للبشرة الدهنية', 'مرطب مع الروكتان', 'سعر بيوديرما سيبيوم هيدرا في مصر', 'bioderma sebium hydra']
        : ['bioderma sebium hydra', 'sebium hydra 40ml', 'moisturiser for isotretinoin', 'bioderma egypt', 'acne prone skin moisturiser'],
    fallbackImage: `${IMAGES}/pack.jpg`,
    imageType: 'image/jpeg',
  },
  schema: { brand: 'Bioderma', sku: 'BIOD0001', mpn: 'BIOD0001' },
  breadcrumb: {
    category: { ar: 'العناية بالبشرة', en: 'Skincare' },
    schemaLabel: { ar: 'بيوديرما سبيوم هيدرا', en: 'Bioderma Sébium Hydra' },
    label: { ar: 'بيوديرما سبيوم هيدرا', en: 'Bioderma Sébium Hydra' },
  },
};
