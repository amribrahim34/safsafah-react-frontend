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
  wheelTitle: { ar: 'ليه بنفسجي؟', en: 'Why violet?' },
  wheel: {
    ar: 'البنفسجي عكس الأصفر على دايرة الألوان، فلما يتحط فوقه بيهدّيه.',
    en: 'Violet sits opposite yellow on the colour wheel, so layering it on top softens the yellow.',
  },
  yellow: { ar: 'اصفرار', en: 'Yellow' },
  violet: { ar: 'بنفسجي', en: 'Violet' },
  neutral: { ar: 'درجة أهدى', en: 'Calmer tone' },
  illustration: {
    ar: 'رسم توضيحي للفكرة، مش صورة لنتيجة. النتيجة بتختلف حسب لون الشعر وحالته.',
    en: 'An illustration of the idea, not a result photo. Results vary with hair colour and condition.',
  },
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
  labelTitle: { ar: 'المكتوب على العبوة', en: 'What the jar says' },
  labelFacts: [
    { ar: 'يحافظ على اللون، وآمن على الشعر المصبوغ', en: 'Colour maintenance, colour safe' },
    { ar: 'يخلّي الأشقر أفتح في المظهر وألمع', en: 'Makes blondes brighter and shinier' },
    { ar: 'يحمي من أشعة الشمس والحرارة ويرجّع رطوبة الشعر', en: 'Protects from UV and heat, restores moisture' },
    { ar: 'خالي من السلفات والفوسفات والبارابين', en: 'Sulfate, phosphate and paraben free' },
    { ar: 'بخلاصة الماكا، 500 مل', en: 'With maca essence, 500 ml' },
  ],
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
