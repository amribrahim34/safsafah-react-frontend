import type { CSSProperties } from 'react';

/**
 * The jar's violet, in place of the site's teal inside this page only. Tailwind v4 colours are
 * CSS variables, so the shared price, form, FAQ and sticky bar follow along.
 */
export const VIOLET_THEME = {
  '--color-teal-50': '#f6f2fb',
  '--color-teal-100': '#ebe3f6',
  '--color-teal-200': '#d8c9ee',
  '--color-teal-300': '#bda3e0',
  '--color-teal-400': '#9c75ce',
  '--color-teal-500': '#7f52b8',
  '--color-teal-600': '#6b3aa3',
  '--color-teal-700': '#572b88',
  '--color-teal-800': '#46236d',
  '--color-teal-900': '#2e1748',
} as CSSProperties;

export const HERO_COPY = {
  headline: { ar: 'ماسك بنفسجي يقلّل اصفرار الشعر الأشقر', en: 'The purple mask that tones down yellow in blonde hair' },
  lede: {
    ar: 'للشعر الأشقر والمسحوب لونه والهايلايت والرمادي. يرطّب ويسيب الشعر ناعم ولامع في 5 لـ 10 دقايق بعد الشامبو.',
    en: 'For blonde, bleached, highlighted and grey hair. Moisturises and leaves it soft and shiny, 5 to 10 minutes after shampoo.',
  },
  twoJars: { ar: 'اطلبي عبوتين والشحن مجاني', en: 'Order 2 jars and shipping is free' },
  badgePrimary: { ar: 'للشعر الأشقر والرمادي', en: 'For blonde and grey hair' },
  badgeSecondary: { ar: '500 مل، خالي من السلفات', en: '500 ml, sulfate free' },
  packaging: { ar: 'تغليف آمن', en: 'Packed securely' },
};

export type ShadeId = 'blonde' | 'highlights' | 'grey' | 'dark' | 'red';

export const SHADES = [
  {
    id: 'blonde' as ShadeId,
    swatch: 'linear-gradient(135deg, #f3e3ae, #d8b866)',
    label: { ar: 'أشقر أو مسحوب لونه', en: 'Blonde or bleached' },
    suits: true,
    answer: {
      ar: 'أيوه، ده معمول ليكي. البنفسجي بيقلّل الاصفرار اللي بيظهر بعد السحب أو مع الوقت.',
      en: 'Yes, this is made for you. Violet tones down the yellow that shows after bleaching or over time.',
    },
  },
  {
    id: 'highlights' as ShadeId,
    swatch: 'repeating-linear-gradient(100deg, #6b4a32 0 7px, #e3c27c 7px 12px)',
    label: { ar: 'هايلايت', en: 'Highlights' },
    suits: true,
    answer: {
      ar: 'أيوه. تأثيره هيبان على الخصلات الفاتحة، والباقي هياخد ترطيب ولمعان.',
      en: 'Yes. You will see the toning on the light strands, and the rest gets moisture and shine.',
    },
  },
  {
    id: 'grey' as ShadeId,
    swatch: 'linear-gradient(135deg, #e6e4ea, #a9a6b2)',
    label: { ar: 'رمادي أو فضي', en: 'Grey or silver' },
    suits: true,
    answer: {
      ar: 'أيوه. بيقلّل الصفار اللي بيبان على الشعر الرمادي ويخلّي لونه أصفى.',
      en: 'Yes. It tones down the yellow cast that grey hair picks up, so the colour looks cleaner.',
    },
  },
  {
    id: 'dark' as ShadeId,
    swatch: 'linear-gradient(135deg, #4a342a, #1c1210)',
    label: { ar: 'بني أو أسود', en: 'Brown or black' },
    suits: false,
    answer: {
      ar: 'مش هينفعك في اللون: البنفسجي مش بيبان على الشعر الغامق. لو محتاجة ترطيب وإصلاح، شوفي باقي ماسكات كارسيل.',
      en: 'It will not do much for colour: violet does not show on dark hair. For moisture and repair, see the other Karseell masks.',
    },
  },
  {
    id: 'red' as ShadeId,
    swatch: 'linear-gradient(135deg, #b5553a, #6e241b)',
    label: { ar: 'أحمر أو نحاسي', en: 'Red or copper' },
    suits: false,
    answer: {
      ar: 'مش مناسب: ممكن يطفّي الدفا اللي في الأحمر والنحاسي. شوفي باقي ماسكات كارسيل.',
      en: 'Not a match: it can dull the warmth in red and copper shades. See the other Karseell masks.',
    },
  },
];

export const SHADE_COPY = {
  title: { ar: 'هل الماسك ده مناسب لشعرك؟', en: 'Is this mask right for your hair?' },
  prompt: { ar: 'اختاري لون شعرك دلوقتي', en: 'Pick your current hair colour' },
  order: { ar: 'اطلبي الماسك', en: 'Order the mask' },
  others: { ar: 'شوفي منتجات كارسيل', en: 'See Karseell products' },
};

export const ROUTINE_COPY = {
  title: { ar: 'طريقة الاستخدام', en: 'How to use it' },
  steps: [
    {
      title: { ar: 'اغسلي شعرك', en: 'Shampoo' },
      body: { ar: 'بالشامبو، واعصري المية الزيادة بالفوطة.', en: 'Wash, then towel off the extra water.' },
    },
    {
      title: { ar: 'وزّعي الماسك', en: 'Apply' },
      body: { ar: 'من نص الشعر للأطراف. الجوانتي بيحمي إيدك من الصبغة.', en: 'From mid-lengths to ends. Gloves keep your hands clean.' },
    },
    {
      title: { ar: 'استني 5 لـ 10 دقايق', en: 'Wait 5 to 10 minutes' },
      body: { ar: 'ابدئي بـ 5 دقايق أول مرة.', en: 'Start with 5 the first time.' },
    },
    {
      title: { ar: 'اشطفي كويس', en: 'Rinse well' },
      body: { ar: 'وكرّريه مرة أو مرتين في الأسبوع.', en: 'Repeat once or twice a week.' },
    },
  ],
  tipsTitle: { ar: 'خدي بالك', en: 'Good to know' },
  tips: [
    { ar: 'أول مرة جرّبيه على خصلة صغيرة قبل ما توزعيه على شعرك كله.', en: 'The first time, test it on one strand before the rest.' },
    { ar: 'متزوّديش الوقت ولا عدد المرات، علشان ميسيبش لمسة بنفسجي على الشعر الفاتح.', en: 'Do not overdo the time or frequency, or very light hair can pick up a violet tint.' },
    { ar: 'استخدمي جوانتي وفوطة غامقة، وأبعديه عن فروة الراس.', en: 'Use gloves and a dark towel, and keep it off the scalp.' },
  ],
  // An assumption stated to the shopper, not a promise: longer hair takes more.
  mlPerUse: 25,
};

export const VIDEO_COPY = { title: { ar: 'شوفي الماسك في الفيديو', en: 'See the mask on video' } };

export interface LandingVideo {
  /** File under /public, e.g. `/videos/karseell/review-1.mp4`. */
  src: string;
  /** Still frame shown before playing. */
  poster: string;
  caption: { ar: string; en: string };
}

/**
 * Videos from Karseell's own site. The people in them are not Safsafah customers, so no caption
 * may call them that. The section disappears if the list is emptied.
 */
export const KARSEELL_VIDEOS: LandingVideo[] = [
  {
    src: '/videos/karseell/application.mp4',
    poster: '/videos/karseell/application.jpg',
    // The very light results in it were bleached first.
    caption: {
      ar: 'توزيع الماسك على الشعر. الدرجات الفاتحة جداً محتاجة سحب لون.',
      en: 'Applying the mask. The very light shades need bleaching first.',
    },
  },
  {
    src: '/videos/karseell/unboxing.mp4',
    poster: '/videos/karseell/unboxing.jpg',
    caption: {
      ar: 'فتح العبوة وشكل الماسك من جوه (بالإنجليزي).',
      en: 'Opening the jar and a look at the mask inside.',
    },
  },
];

export const HERO_RATING = {
  from: { ar: 'من', en: 'from' },
  label: { ar: 'تقييم للماسك على نون', en: 'ratings for this mask on Noon' },
};

export const ORDER_NOW = { ar: 'اطلبي دلوقتي، الدفع عند الاستلام', en: 'Order now, pay on delivery' };

/** Causes as listed by Healthline, "What does purple shampoo do?". */
export const WHY_COPY = {
  title: { ar: 'ليه الأشقر بيقلب على أصفر؟', en: 'Why does blonde turn yellow?' },
  lede: {
    ar: 'سحب اللون بيسيب الشعر فاتح، وأي درجة دافية بتبان عليه بسرعة. ومع الأيام فيه حاجات بتطلّع الاصفرار:',
    en: 'Lightening leaves hair pale, so any warm tone shows quickly. Over the days, these bring out the yellow:',
  },
  causes: [
    { id: 'water', title: { ar: 'المية العسرة', en: 'Hard water' }, body: { ar: 'المعادن اللي فيها بتترسب على الشعر.', en: 'Its minerals build up on hair.' } },
    { id: 'sun', title: { ar: 'الشمس', en: 'Sun' }, body: { ar: 'الأشعة فوق البنفسجية بتأثر على اللون.', en: 'UV light affects the colour.' } },
    { id: 'heat', title: { ar: 'السشوار والمكواة', en: 'Heat styling' }, body: { ar: 'الحرارة المتكررة بتبيّن الدرجة الدافية.', en: 'Repeated heat brings out warmth.' } },
    { id: 'fade', title: { ar: 'الصبغة أو التونر وهو بيبهت', en: 'Fading dye or toner' }, body: { ar: 'اللي كان مداري الأصفر بيروح مع الغسيل.', en: 'What was hiding the yellow washes out.' } },
  ],
  answer: {
    ar: 'البنفسجي عكس الأصفر على دايرة الألوان، علشان كده بيهدّيه من غير ما يصبغ شعرك.',
    en: 'Violet sits opposite yellow on the colour wheel, so it calms it without dyeing your hair.',
  },
  source: { ar: 'المصدر: موقع Healthline الطبي', en: 'Source: Healthline' },
  illustration: {
    ar: 'رسم توضيحي للفكرة، مش صورة لنتيجة. النتيجة بتختلف حسب لون الشعر وحالته.',
    en: 'An illustration of the idea, not a result photo. Results vary with hair colour and condition.',
  },
  from: { ar: 'أصفر', en: 'Brassy' },
  to: { ar: 'أهدى', en: 'Calmer' },
};

export const BENEFITS_COPY = {
  title: { ar: 'ماسك وتونر في خطوة واحدة', en: 'A mask and a toner in one step' },
  imageAlt: { ar: 'العبوة مفتوحة وباين فيها قوام الماسك البنفسجي', en: 'The open jar showing the violet cream' },
  imageCaption: { ar: 'لونه بنفسجي غامق فعلاً. من فيديو كارسيل.', en: 'It really is deep violet. From Karseell’s video.' },
  items: [
    { id: 'tone', title: { ar: 'بيهدّي الاصفرار', en: 'Calms yellow' }, body: { ar: 'الصبغة البنفسجية بتشتغل على الخصلات الفاتحة وأنتي مستنية.', en: 'Violet pigment works on light strands while you wait.' } },
    { id: 'soft', title: { ar: 'بيرطّب الشعر', en: 'Moisturises' }, body: { ar: 'الشعر المسحوب بيبقى ناشف، والماسك بيرجّع له رطوبته ونعومته.', en: 'Bleached hair runs dry; the mask gives back moisture and softness.' } },
    { id: 'shine', title: { ar: 'بيلمّع الأشقر', en: 'Adds shine' }, body: { ar: 'لما الأصفر يهدا، الأشقر بيبان أنور وألمع.', en: 'With less yellow, blonde looks brighter and shinier.' } },
    { id: 'safe', title: { ar: 'آمن على الشعر المصبوغ', en: 'Colour safe' }, body: { ar: 'خالي من السلفات والفوسفات. وكارسيل بتقول إنه بيحمي من الشمس والحرارة.', en: 'Sulfate and phosphate free. Karseell says it also protects from sun and heat.' } },
  ],
};

export const EXPECT_COPY = {
  title: { ar: 'اعرفي هيعمل إيه قبل ما تطلبيه', en: 'Know what it does before you order' },
  doesTitle: { ar: 'هيعمل', en: 'It will' },
  does: [
    { ar: 'يقلّل الاصفرار في الأشقر والرمادي', en: 'Reduce yellow in blonde and grey hair' },
    { ar: 'يرطّب ويسيب الشعر أنعم', en: 'Moisturise and soften' },
    { ar: 'يدّي لمعان', en: 'Add shine' },
    { ar: 'يدّي نتيجة أوضح على الشعر الفاتح', en: 'Show best on light hair' },
  ],
  doesNotTitle: { ar: 'مش هيعمل', en: 'It will not' },
  doesNot: [
    { ar: 'يفتّح لون الشعر أو الصبغة', en: 'Lighten your hair or dye' },
    { ar: 'يحوّل الأشقر لرمادي أو بلاتيني', en: 'Turn blonde into grey or platinum' },
    { ar: 'يغطّي الشيب', en: 'Cover grey hair' },
    { ar: 'يبان على الشعر البني أو الأسود', en: 'Show on brown or black hair' },
    { ar: 'يدوم للأبد، التأثير بيقل مع الغسيل', en: 'Last forever, it fades with washing' },
  ],
};

export const STEPS_COPY = {
  title: { ar: 'الطلب بيوصلك إزاي؟', en: 'How your order reaches you' },
  steps: [
    { title: { ar: 'اكتبي اسمك ورقمك وعنوانك', en: 'Leave your name, number and address' }, body: { ar: 'من غير تسجيل حساب ومن غير دفع.', en: 'No account and no payment.' } },
    { title: { ar: 'هنكلمك نأكد الميعاد', en: 'We call to confirm' }, body: { ar: 'فريق خدمة العملاء بيتصل بيكي.', en: 'Customer service rings you.' } },
    { title: { ar: 'استلمي وادفعي', en: 'Receive and pay' }, body: { ar: 'خلال 3 إلى 7 أيام، والدفع كاش.', en: 'Within 3 to 7 days, in cash.' } },
  ],
  returns: {
    ar: 'غيّرتي رأيك؟ رجّعيه خلال 14 يوم طول ما العبوة مقفولة ومش مستخدمة.',
    en: 'Changed your mind? Return it within 14 days, unopened and unused.',
  },
};

export const FINAL_COPY = {
  title: { ar: 'خلّي الأشقر يبان أشقر', en: 'Let your blonde look blonde' },
  body: { ar: '500 مل، تحطيه 5 لـ 10 دقايق بعد الشامبو.', en: '500 ml. 5 to 10 minutes after shampoo.' },
};
