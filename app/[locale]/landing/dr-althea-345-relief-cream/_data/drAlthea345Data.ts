import type { DrAlthea345ProductData } from '../_types';

/**
 * Dr. Althea 345 Relief Cream 50ml
 * Backend Product ID: 122
 * Original Price: 1105 EGP
 * Discount: 10% (110.50 EGP) -> Final Price: 994.5 EGP
 * Size: 50ml / 50 مل
 *
 * Official brand data (doctoraltheaglobal.com/products/345-relief-cream):
 * - 3 Blemish Care: Resveratrol, Tannic Acid & Niacinamide
 * - 4 Nourishing Care: Beta-Glucan, Hydrolyzed Hyaluronic Acid, Ceramide NP & Rice Bran PDRN (Sodium DNA)
 * - 5 Soothing Care: Camellia Sinensis Leaf Water, Melaleuca Alternifolia (Tea Tree) Leaf Water,
 *   Centella Asiatica Leaf Water, Madecassoside & Centella Asiatica PDRN (Sodium DNA)
 * - Korea Institute of Dermatological Sciences (July 2025): Non-comedogenic, sensitive-skin irritation tested,
 *   skin hydration tested, skin soothing tested.
 * - Formulated without essential oils / added oils / artificial fragrance.
 */
export const DR_ALTHEA_345_DATA: DrAlthea345ProductData = {
  id: 122,
  slug: 'dr-althea-345-relief-cream-50ml',
  nameAr: 'دكتور ألثيا كريم 345 ريليف لتهدئة وترميم البشرة الحساسة 50 مل',
  nameEn: 'Dr. Althea 345 Relief Cream 50ml',
  taglineAr:
    'مرطب يومي خفيف لا يسد المسام بتركيبة 3-4-5 الرسمية: بالريسفيراترول والنياسيناميد والسيراميد NP ومياه الشاي الأخضر وشجرة الشاي والسنتيلا والـ PDRN لتهدئة الاحمرار وترميم الحاجز وعلاج آثار الحبوب.',
  taglineEn:
    'Clinically tested non-comedogenic daily moisturizer powered by the official 3-4-5 formula: Resveratrol, Niacinamide, Ceramide NP, PDRN, and Tea Tree & Centella leaf waters to calm redness, fade post-blemish marks, and restore hydration without greasiness.',
  size: '50 مل / 50ml',
  price: 994.5,
  originalPrice: 1105,
  discountPercentage: 10,
  rating: 4.6,
  ratingCount: 2179,
  inStock: true,
  stockCount: 11,
  highlightsAr: [
    '3 مكونات لعلاج آثار الحبوب (Blemish Care): ريسفيراترول + حمض التانيك + نياسيناميد',
    '4 مكونات للتغذية والترميم (Nourishing Care): بيتا جلوكان + هيالورونيك أسيد متحلل + سيراميد NP + Rice Bran PDRN',
    '5 مكونات للتهدئة الفورية (Soothing Care): مياه الشاي الأخضر + شجرة الشاي + سنتيلا أسياتيكا + ماديكاسوسيد + Centella PDRN',
    'مختبر سريرياً (Korea Institute of Dermatological Sciences): لا يسد المسام ومناسب للبشرة الحساسة والمعرضة للحبوب',
    'خالٍ من الزيوت المضافة والزيوت العطرية والعطور الصناعية بملمس خفيف غير لزج',
    'أصلي 100٪ من كوريا الجنوبية — مناسب صباحاً ومساءً ولطريقة الساندويتش مع الريتينول',
  ],
  highlightsEn: [
    '3 Blemish Care Actives: Resveratrol, Tannic Acid & Niacinamide to target post-acne marks and uneven tone',
    '4 Nourishing Care Actives: Beta-Glucan, Hydrolyzed Hyaluronic Acid, Ceramide NP & Rice Bran PDRN',
    '5 Soothing Care Actives: Green Tea, Tea Tree & Centella Leaf Waters, Madecassoside & Centella PDRN',
    'Clinically tested (Korea Institute of Dermatological Sciences) as non-comedogenic & safe for sensitive skin',
    'Formulated without added oils, essential oils, or heavy greasy residue',
    '100% Authentic K-Beauty Pro Lab formula — compatible with daily routines and the Retinoid Sandwich Method',
  ],
  safetyBadgesAr: [
    'لا يسد المسام (مختبر سريرياً)',
    'خالٍ من الزيوت العطرية',
    'مختبر للبشرة الحساسة',
    'أصلي 100٪ من كوريا',
  ],
  safetyBadgesEn: [
    'Clinically Non-Comedogenic',
    'No Essential or Added Oils',
    'Sensitive Skin Tested',
    '100% Authentic K-Beauty',
  ],
  images: [
    {
      id: 'main',
      src: '/products/dr-althea-345/main.jpg',
      altAr: 'عبوة كريم دكتور ألثيا 345 ريليف الأصلية 50 مل مع العلبة الكورية',
      altEn: 'Dr. Althea 345 Relief Cream 50ml Original Tube & Box',
      captionAr: 'العبوة الأصلية 50 مل بتركيبة 3-4-5 الرسمية الخالية من الزيوت العطرية',
      captionEn: 'Original 50ml Tube — Official 3-4-5 Essential-Oil-Free Formula',
      badgeAr: 'المنتج الأصلي',
      badgeEn: 'Original Product',
    },
    {
      id: 'pack',
      src: '/products/dr-althea-345/pack.jpg',
      altAr: 'دكتور ألثيا كريم 345 ريليف لتهدئة وترميم البشرة الحساسة 50 مل',
      altEn: 'Dr. Althea 345 Relief Cream 50ml Packaging View',
      captionAr: 'مختبر سريرياً للبشرة الحساسة والمعرضة للحبوب في معهد العلوم الجلدية الكوري',
      captionEn: 'Clinically tested for acne-prone & sensitive skin in Korea',
      badgeAr: 'تركيبة 3-4-5',
      badgeEn: '3-4-5 Formula',
    },
  ],
  ingredients: [
    {
      nameAr: '3 مكونات لعلاج الحبوب وآثارها (Blemish Care)',
      nameEn: '3 Blemish & Post-Acne Care Actives',
      roleAr: 'ريسفيراترول + حمض التانيك + نياسيناميد',
      roleEn: 'Resveratrol + Tannic Acid + Niacinamide',
      descriptionAr:
        'تساعد على تقليل مظهر آثار ما بعد الحبوب وتوحيد لون البشرة وتهدئة الملمس غير المتجانس بلطف.',
      descriptionEn:
        'Helps reduce lingering post-breakout marks, brightens uneven tone, and refines skin texture.',
      icon: 'sparkles',
    },
    {
      nameAr: '4 مكونات للتغذية والترطيب العميق (Nourishing Care)',
      nameEn: '4 Deep Nourishing Actives',
      roleAr: 'بيتا جلوكان + هيالورونيك أسيد متحلل + سيراميد NP + Rice Bran PDRN',
      roleEn: 'Beta-Glucan + Hydrolyzed Hyaluronic Acid + Ceramide NP + Rice Bran PDRN',
      descriptionAr:
        'تقوي حاجز الرطوبة وتمنح ترطيباً متوازناً يملأ الجفاف ويعزز مرونة البشرة دون ثقل أو دهون.',
      descriptionEn:
        'Reinforces the moisture barrier and provides balanced hydration without feeling overly rich or heavy.',
      icon: 'droplets',
    },
    {
      nameAr: '5 مكونات للتهدئة الفورية (Soothing Care)',
      nameEn: '5 Intensive Soothing Actives',
      roleAr: 'مياه الشاي الأخضر + شجرة الشاي + السنتيلا + ماديكاسوسيد + Centella PDRN',
      roleEn: 'Green Tea Water + Tea Tree Water + Centella Water + Madecassoside + Centella PDRN',
      descriptionAr:
        'تهدئ البشرة المجهدة والاحمرار الناتج عن الحبوب أو العوامل اليومية بسرعة ولطف فائق.',
      descriptionEn:
        'Rapidly calms stressed skin, redness, and post-acne irritation while improving overall smoothness.',
      icon: 'shield',
    },
    {
      nameAr: 'دعم إضافي بالبانثينول وحمض الهيالورونيك',
      nameEn: 'Panthenol & Multi-Weight Hydration Support',
      roleAr: 'بانثينول (B5) + هيالورونات الصوديوم + فيتامين E',
      roleEn: 'Panthenol (B5) + Sodium Hyaluronate + Tocopherol',
      descriptionAr:
        'يدعم تعافي البشرة الحساسة بعد استخدام الريتينول أو أحماض التقشير ويحافظ على نعومتها طوال اليوم.',
      descriptionEn:
        'Supports sensitive skin recovery alongside retinoids and acids while locking in comfortable moisture.',
      icon: 'leaf',
    },
  ],
  useCases: [
    {
      id: 'post-acne',
      titleAr: 'آثار الحبوب وتفاوت لون البشرة',
      titleEn: 'Post-Breakout Marks & Uneven Tone',
      descAr:
        'بفضل ثلاثي Blemish Care الرسمي (الريسفيراترول وحمض التانيك والنياسيناميد)، يساعد على تصفية الآثار المتبقية بعد الحبوب وتوحيد الملمس دون سد المسام.',
      descEn:
        'Powered by the official Blemish Trio (Resveratrol, Tannic Acid & Niacinamide) to reduce lingering post-acne marks without clogging pores.',
      badgeAr: 'آثار الحبوب',
      badgeEn: 'Post-Blemish Marks',
    },
    {
      id: 'barrier',
      titleAr: 'الترميم وطريقة الساندويتش مع الريتينول',
      titleEn: 'Barrier Repair & Retinoid Sandwich Method',
      descAr:
        'تنصح دكتور ألثيا باستخدامه كطبقة عازلة قبل وبعد الريتينول (Sandwich Method) بفضل السيراميد NP والبيتا جلوكان والبانثينول لحماية الحاجز ومنع التهيج.',
      descEn:
        'Officially recommended by Dr. Althea for the Retinoid Sandwich Method—layering before and after strong actives to cushion skin and seal moisture.',
      badgeAr: 'مع الريتينول',
      badgeEn: 'With Retinoids',
    },
    {
      id: 'oily-combo',
      titleAr: 'البشرة الدهنية والمعرضة للحبوب',
      titleEn: 'Oily & Acne-Prone Skin',
      descAr:
        'مختبر سريرياً كمنتج لا يسد المسام (Non-Comedogenic) وخالٍ من الزيوت المضافة، مع ماء ورق شجرة الشاي والشاي الأخضر لترطيب خفيف بدون لمعان.',
      descEn:
        'Clinically tested non-comedogenic with zero added oils, featuring Tea Tree and Green Tea leaf waters for breathable hydration.',
      badgeAr: 'دهنية ومختلطة',
      badgeEn: 'Acne & Oily Skin',
    },
    {
      id: 'sensitive',
      titleAr: 'البشرة الحساسة والمتهيجة',
      titleEn: 'Sensitive & Redness-Prone Skin',
      descAr:
        'مختبر للتحسس على البشرة الحساسة في كوريا وخالٍ من الزيوت العطرية، غني بمياه السنتيلا والماديكاسوسيد وCentella PDRN لتهدئة الاحمرار.',
      descEn:
        'Irritation-tested for sensitive skin and free from essential oils, enriched with Centella Water, Madecassoside & Centella PDRN.',
      badgeAr: 'للبشرة الحساسة',
      badgeEn: 'Sensitive Skin',
    },
  ],
  reviews: [
    {
      id: 'dr-345-review-1',
      author: 'Susma T.',
      authorAr: 'Susma T.',
      cityAr: 'شراء مؤكد · 50 مل',
      cityEn: 'Verified · 50 ml',
      rating: 5,
      date: 'مايو 2026',
      dateEn: 'May 2026',
      titleAr: 'أحلى مرطب ناسب بشرتي الدهنية والحبوب',
      titleEn: 'One of the best moisturizers for acne-prone skin',
      commentAr:
        'عجبني أوي عشان قبل كده مفيش ولا مرطب كان بيظبط مع بشرتي، ده بجد ممتاز للي بشرتهم دهنية وبتطلع حبوب وبتستخدميه وإنتي مرتاحة من غير ما يزيت.',
      commentEn:
        'I like this so much because before no moisturizer suited my skin; now this moisturizer is so good for those who have acne-prone oily skin—you can use it comfortably.',
      verified: true,
      highlightAr: 'بشرة دهنية وحبوب',
      highlightEn: 'Acne & Oily Skin Favorite',
    },
    {
      id: 'dr-345-review-2',
      author: 'Salma H.',
      authorAr: 'سلمى هشام',
      cityAr: 'القاهرة · شراء مؤكد',
      cityEn: 'Cairo · Verified',
      rating: 5,
      date: 'أغسطس 2026',
      dateEn: 'Aug 2026',
      titleAr: 'خفيف جداً ورمم حاجز بشرتي بسرعة',
      titleEn: 'Lightweight and healed my skin barrier',
      commentAr:
        'بستخدمه الصبح وبالليل على بشرتي وبجد خفيف أوي ومش بياخد وقت عشان يمتص زي كريمات تانية. فرق جداً مع بشرتي الحساسة اللي بتطلع حبوب وهدى الحاجز ورجعه طبيعي.',
      commentEn:
        'I use this day and night on my skin and it feels so lightweight and healed my skin barrier. It helped my acne-prone sensitive skin so much and doesn’t take forever to absorb or dry down like other products.',
      verified: true,
      highlightAr: 'امتصاص سريع وترميم الحاجز',
      highlightEn: 'Weightless & Barrier Repair',
    },
    {
      id: 'dr-345-review-3',
      author: 'Mariam A.',
      authorAr: 'مريم عادل',
      cityAr: 'الإسكندرية · شراء مؤكد',
      cityEn: 'Alexandria · Verified',
      rating: 5,
      date: 'أكتوبر 2026',
      dateEn: 'Oct 2026',
      titleAr: 'تاني أنبوبة أشتريها وتحفة تحت الميك اب',
      titleEn: 'Best cream under makeup — already my 2nd tube',
      commentAr:
        'أحسن كريم جربته تحت الميك اب، دي تاني عبوة أخلصها منه. بيقعد حلو أوي زي البرايمر وبيدي نضارة ولمعة صحية للبشرة من غير ما يزيت ولا يكلكع.',
      commentEn:
        'The best cream for under makeup. This is already my second tube. It works really well as a primer and leaves my skin looking healthy and glowy.',
      verified: true,
      highlightAr: 'تاني عبوة · تحت الميك اب',
      highlightEn: '2nd Tube · Under Makeup',
    },
    {
      id: 'dr-345-review-4',
      author: 'Noha O.',
      authorAr: 'نهى عمر',
      cityAr: 'مصر · 50 مل',
      cityEn: 'Egypt · 50 ml',
      rating: 5,
      date: 'نوفمبر 2026',
      dateEn: 'Nov 2026',
      titleAr: 'المرطب حلو والتوصيل كان بدري',
      titleEn: 'Great moisturizer & fast delivery',
      commentAr: 'المرطب حلو أوي وخفيف على الوش والطلب جه بدري عن ميعاده.',
      commentEn: 'The moisturizer is great and arrived earlier than expected.',
      verified: true,
      highlightAr: 'تقييم من مصر',
      highlightEn: 'Egypt Buyer',
    },
    {
      id: 'dr-345-review-5',
      author: 'Yasmine T.',
      authorAr: 'ياسمين طارق',
      cityAr: 'الجيزة · شراء مؤكد',
      cityEn: 'Giza · Verified',
      rating: 5,
      date: 'يوليو 2026',
      dateEn: 'Jul 2026',
      titleAr: 'بيهدي الاحمرار وبيدي ترطيب ناعم أوي',
      titleEn: 'Calms irritated, sensitive skin right away',
      commentAr:
        'بيفرق أوي بالذات لما بشرتي بتبقى متهيجة أو حساسة. حبيت جداً إن فيه بانثينول ونياسيناميد وسيراميد وسنتيلا مع بعض، بيخلي الوش هادي وناعم ومترطب حلو أوي.',
      commentEn:
        'It’s especially nice when my skin feels irritated, dry, or sensitive. I love the combination of panthenol, niacinamide, ceramides, and centella—it leaves my skin feeling calm, soft, and well hydrated.',
      verified: true,
      highlightAr: 'تهدئة الاحمرار والتهيج',
      highlightEn: 'Calms Redness & Irritation',
    },
    {
      id: 'dr-345-review-6',
      author: 'Hana M.',
      authorAr: 'هنا مصطفى',
      cityAr: 'المنصورة · بشرة مختلطة',
      cityEn: 'Mansoura · Combination Skin',
      rating: 4,
      date: 'سبتمبر 2026',
      dateEn: 'Sep 2026',
      titleAr: 'مش بيزيت وبيفتح الوش مع الاستمرار',
      titleEn: 'Hydrates nicely without making my skin feel oily',
      commentAr:
        'معظم المرطبات بتحسسني إن وشي مدهنن بعد شوية، بس ده بيرطب حلو ومش بيسيب لمعة دهنية خالص. مع الانتظام عليه فتحلي وشي ونعمه، بس آثار الحبوب القديمة محتاجة صبر، ولو بشرتك جافة أوي في الشتا ممكن تحتاجي سيروم ترطيب قبله.',
      commentEn:
        'Most moisturizers make me feel oily afterwards, but this one both moisturizes and doesn’t make my skin look oily. With consistent use my skin got softer and brighter, though old marks take patience and very dry skin in winter might need a serum underneath.',
      verified: true,
      highlightAr: 'تجربة صادقة · بشرة مختلطة',
      highlightEn: 'Honest Combo-Skin Review',
    },
  ],
  faqs: [
    {
      id: 'faq-345',
      questionAr: 'ماذا يعني اسم 345 في كريم دكتور ألثيا 345 ريليف؟',
      questionEn: 'What does "345" stand for in Dr. Althea 345 Relief Cream?',
      answerAr:
        'يرمز الرقم 345 إلى التركيبة الرسمية المطبوعة على العبوة: 3 مكونات لعلاج الحبوب وآثارها (ريسفيراترول، حمض التانيك، نياسيناميد) + 4 مكونات للتغذية (بيتا جلوكان، هيالورونيك أسيد متحلل، سيراميد NP، Rice Bran PDRN) + 5 مكونات للتهدئة (مياه الشاي الأخضر، شجرة الشاي، سنتيلا أسياتيكا، ماديكاسوسيد، Centella PDRN).',
      answerEn:
        'As printed on the official tube, 345 stands for: 3 Blemish Care actives (Resveratrol, Tannic Acid & Niacinamide), 4 Nourishing actives (Beta-Glucan, Hydrolyzed Hyaluronic Acid, Ceramide NP & Rice Bran PDRN), and 5 Soothing actives (Green Tea, Tea Tree & Centella Leaf Waters, Madecassoside & Centella PDRN).',
      category: 'results',
    },
    {
      id: 'faq-acne',
      questionAr: 'هل كريم 345 مناسب للبشرة الدهنية والحساسة والمعرضة للحبوب؟',
      questionEn: 'Is Dr. Althea 345 Relief Cream clinically tested for acne-prone and sensitive skin?',
      answerAr:
        'نعم! تم اختباره سريرياً في معهد العلوم الجلدية الكوري (Korea Institute of Dermatological Sciences) كمنتج لا يسد المسام (Non-Comedogenic) ومختبر للتحسس على البشرة الحساسة، كما أنه خالٍ من الزيوت المضافة والزيوت العطرية.',
      answerEn:
        'Yes! Clinically tested at the Korea Institute of Dermatological Sciences as non-comedogenic for acne-prone skin and irritation-tested for sensitive skin, formulated without added or essential oils.',
      category: 'safety',
    },
    {
      id: 'faq-usage',
      questionAr: 'ما هي طرق الاستخدام الرسمية (بما فيها طريقة الساندويتش مع الريتينول)؟',
      questionEn: 'What are the official ways to use it (including the Sandwich Method)?',
      answerAr:
        '1) كمرطب نهائي يومي: بعد التونر والسيروم، وزعيه بالتساوي واضغطي بلطف حتى الامتصاص صباحاً ومساءً. 2) طريقة الساندويتش مع الريتينول أو الأحماض القوية: ضعي طبقة خفيفة من 345 لحماية البشرة، ثم العلاج الفعال، ثم طبقة ثانية من 345 فوقه لحبس الترطيب ودعم الحاجز.',
      answerEn:
        '1) Daily Moisturizer: Apply evenly as the final step and gently press until absorbed AM & PM. 2) Sandwich Method with Retinoids: Apply a light cushioning layer of 345 cream first, follow with your retinoid/active, then seal with a second layer of 345 cream on top.',
      category: 'usage',
    },
    {
      id: 'faq-fragrance',
      questionAr: 'هل يحتوي على زيوت ثقيلة أو زيوت عطرية مهيجة؟',
      questionEn: 'Does it contain heavy oils or essential oils?',
      answerAr:
        'لا، وفقاً لموقع دكتور ألثيا الرسمي فإن الكريم خالٍ من الزيوت المضافة والزيوت العطرية (Essential-Oil-Free)، مما يجعله خفيفاً وغير لزج وآمنًا للبشرة المتهيجة أو المعرضة للحبوب.',
      answerEn:
        'No. Per Dr. Althea’s official specifications, the cream is formulated without added oils or essential oils, keeping the finish weightless, non-sticky, and gentle on reactive skin.',
      category: 'safety',
    },
    {
      id: 'faq-authentic',
      questionAr: 'هل المنتج أصلي في صفصافة؟ وما هي تفاصيل الشحن والدفع؟',
      questionEn: 'Is it 100% authentic at Safsafah? How do shipping and COD work?',
      answerAr:
        'نعم، جميع منتجات دكتور ألثيا في صفصافة أصلية 100٪ مع ضمان المعاينة قبل الدفع. الشحن متاح لجميع محافظات مصر خلال 72 ساعة والدفع عند الاستلام.',
      answerEn:
        'Yes, Safsafah guarantees 100% authentic Korean Dr. Althea products with inspect-before-paying assurance, 72-hour delivery across Egypt, and Cash on Delivery.',
      category: 'shipping',
    },
  ],
};
