import React from 'react';
import { Sparkles, Droplets, ShieldCheck } from 'lucide-react';

interface DrAltheaVisualFormulaProps {
  lang: string;
}

/**
 * Purely visual 3-4-5 skin-action illustration showing how Dr. Althea 345 Relief Cream
 * targets post-blemish marks (3), barrier nourishment (4), and calming relief (5)
 * with minimal reading required.
 */
export const DrAltheaVisualFormula: React.FC<DrAltheaVisualFormulaProps> = ({ lang }) => {
  const isAr = lang === 'ar';

  const tiers = [
    {
      num: '3',
      icon: Sparkles,
      titleAr: '3 لعلاج آثار الحبوب',
      titleEn: '3 Blemish Care',
      tagAr: 'تصفية البقع وتوحيد اللون',
      tagEn: 'Post-Blemish Clarity',
      actives: ['Resveratrol', 'Tannic Acid', 'Niacinamide'],
      badgeBg: 'bg-amber-600',
      chipCls: 'bg-amber-50 text-amber-900 border-amber-200/80',
      barCls: 'bg-amber-600 w-10/12',
    },
    {
      num: '4',
      icon: Droplets,
      titleAr: '4 للتغذية وترميم الحاجز',
      titleEn: '4 Nourishing Care',
      tagAr: 'قوة الترطيب بدون ثقل',
      tagEn: 'Barrier & Moisture Lock',
      actives: ['Beta-Glucan', 'Hydrolyzed HA', 'Ceramide NP', 'Rice Bran PDRN'],
      badgeBg: 'bg-teal-700',
      chipCls: 'bg-teal-50 text-teal-900 border-teal-200/80',
      barCls: 'bg-teal-700 w-11/12',
    },
    {
      num: '5',
      icon: ShieldCheck,
      titleAr: '5 للتهدئة الفورية',
      titleEn: '5 Soothing Care',
      tagAr: 'تهدئة الاحمرار والتهيج',
      tagEn: 'Rapid Calm & Comfort',
      actives: [
        'Green Tea Water',
        'Tea Tree Water',
        'Centella Water',
        'Madecassoside',
        'Centella PDRN',
      ],
      badgeBg: 'bg-emerald-600',
      chipCls: 'bg-emerald-50 text-emerald-900 border-emerald-200/80',
      barCls: 'bg-emerald-600 w-full',
    },
  ];

  return (
    <div className="rounded-3xl bg-gradient-to-br from-teal-50/60 via-white to-stone-50 border border-teal-100/90 p-5 sm:p-8 shadow-xs">
      <div className="text-center max-w-xl mx-auto mb-7">
        <span className="text-[11px] font-bold tracking-widest text-teal-700 uppercase">
          {isAr ? 'خريطة تركيبة 3-4-5 البصرية' : 'Visual 3-4-5 Skin-Action Map'}
        </span>
        <h3 className="mt-1 text-xl sm:text-2xl font-extrabold text-neutral-900">
          {isAr ? 'ماذا تعني أرقام 3 - 4 - 5 لبشرتك؟' : 'How 3 · 4 · 5 Works on Your Skin'}
        </h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left: Custom SVG Multi-Layer Skin & Gel-Cream Visualization */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-white border border-teal-100/80 p-3 sm:p-4 shadow-xs overflow-hidden">
            <div dir="ltr">
              <svg
                viewBox="0 0 420 310"
                className="w-full h-auto select-none"
                role="img"
                aria-label={
                  isAr
                    ? 'رسم توضيحي لطبقات تركيبة 3-4-5 في كريم دكتور ألثيا'
                    : 'Visual diagram of Dr. Althea 3-4-5 formula layers: 3 Blemish, 4 Nourishing, 5 Soothing'
                }
              >
                <defs>
                  <linearGradient id="drAltheaGel" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f0fdfa" />
                    <stop offset="100%" stopColor="#ccfbf1" />
                  </linearGradient>
                  <linearGradient id="drAltheaSurface" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ecfdf5" />
                    <stop offset="100%" stopColor="#ffffff" />
                  </linearGradient>
                </defs>

                {/* Top Cream Droplet / Cushion Layer (Soothing 5) */}
                <rect x="14" y="14" width="392" height="84" rx="18" fill="url(#drAltheaSurface)" stroke="#a7f3d0" strokeWidth="1.5" />
                {/* Left label */}
                <circle cx="48" cy="56" r="18" fill="#059669" />
                <text x="48" y="62" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="900">
                  5
                </text>
                <text x="78" y="48" fill="#065f46" fontSize="13" fontWeight="800">
                  SOOTHING
                </text>
                <text x="78" y="66" fill="#047857" fontSize="10.5" fontWeight="600">
                  Tea Tree · Centella · PDRN
                </text>
                {/* Right soothing droplets & wave visual (x=268..392, zero text overlap) */}
                <path
                  d="M 272 68 Q 304 52 332 66 T 390 60"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeOpacity="0.55"
                />
                <circle cx="288" cy="46" r="9" fill="#d1fae5" stroke="#10b981" strokeWidth="1.5" />
                <circle cx="318" cy="39" r="12" fill="#a7f3d0" stroke="#059669" strokeWidth="1.5" />
                <circle cx="350" cy="48" r="8.5" fill="#d1fae5" stroke="#10b981" strokeWidth="1.5" />
                <circle cx="378" cy="41" r="10.5" fill="#a7f3d0" stroke="#059669" strokeWidth="1.5" />

                {/* Middle Barrier Brick Layer (Nourishing 4) */}
                <rect x="14" y="112" width="392" height="86" rx="18" fill="url(#drAltheaGel)" stroke="#99f6e4" strokeWidth="1.5" />
                {/* Left label */}
                <circle cx="48" cy="155" r="18" fill="#0f766e" />
                <text x="48" y="161" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="900">
                  4
                </text>
                <text x="78" y="147" fill="#134e4a" fontSize="13" fontWeight="800">
                  NOURISHING
                </text>
                <text x="78" y="165" fill="#0f766e" fontSize="10.5" fontWeight="600">
                  Ceramide NP · HA · PDRN
                </text>
                {/* Right interlocking skin barrier bricks + shield icon (x=268..392) */}
                <g fill="#ffffff" fillOpacity="0.92" stroke="#0f766e" strokeWidth="1.4">
                  <rect x="272" y="128" width="54" height="22" rx="6" />
                  <rect x="332" y="128" width="54" height="22" rx="6" />
                  <rect x="284" y="156" width="54" height="22" rx="6" />
                  <rect x="344" y="156" width="44" height="22" rx="6" />
                </g>
                {/* Barrier brick shield badge */}
                <g transform="translate(332, 155)">
                  <path
                    d="M 0 -13 L 12 -7 L 12 3 C 12 10 6 15 0 18 C -6 15 -12 10 -12 3 L -12 -7 Z"
                    fill="#0f766e"
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <path
                    d="M -4 2 L -1 5 L 5 -2"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                {/* Bottom Post-Acne Clarity Layer (Blemish 3) */}
                <rect x="14" y="212" width="392" height="84" rx="18" fill="#fffbeb" stroke="#fde68a" strokeWidth="1.5" />
                {/* Left label */}
                <circle cx="48" cy="254" r="18" fill="#d97706" />
                <text x="48" y="260" textAnchor="middle" fill="#ffffff" fontSize="16" fontWeight="900">
                  3
                </text>
                <text x="78" y="246" fill="#78350f" fontSize="13" fontWeight="800">
                  BLEMISH CARE
                </text>
                <text x="78" y="264" fill="#b45309" fontSize="10.5" fontWeight="600">
                  Resveratrol · Tannic · B3
                </text>
                {/* Right spot-fading progression circles */}
                <g>
                  <circle cx="278" cy="254" r="11" fill="#f59e0b" fillOpacity="0.45" />
                  <path d="M 295 254 L 311 254" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M 306 249 L 312 254 L 306 259" fill="none" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="328" cy="254" r="11" fill="#fde68a" fillOpacity="0.65" />
                  <path d="M 345 254 L 361 254" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round" />
                  <path d="M 356 249 L 362 254 L 356 259" fill="none" stroke="#d97706" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="378" cy="254" r="11" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
                  <path d="M 374 254 L 377 257 L 383 250" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* Right: 3 Clean Visual Tier Cards (No Paragraphs) */}
        <div className="lg:col-span-7 space-y-3.5">
          {tiers.map((tier) => {
            const Icon = tier.icon;
            return (
              <div
                key={tier.num}
                className="rounded-2xl bg-white border border-neutral-200/80 p-4 sm:p-5 shadow-2xs hover:border-teal-300 transition-all space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-9 h-9 rounded-xl ${tier.badgeBg} text-white text-base font-black flex items-center justify-center shrink-0 shadow-2xs`}
                    >
                      {tier.num}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm sm:text-base font-extrabold text-neutral-900 leading-tight">
                        {isAr ? tier.titleAr : tier.titleEn}
                      </div>
                      <div className="text-xs font-semibold text-teal-700 mt-0.5">
                        {isAr ? tier.tagAr : tier.tagEn}
                      </div>
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-stone-50 text-teal-700 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                {/* Official Active Chips */}
                <div className="flex flex-wrap gap-1.5" dir="ltr">
                  {tier.actives.map((active) => (
                    <span
                      key={active}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${tier.chipCls}`}
                    >
                      {active}
                    </span>
                  ))}
                </div>

                <div className="h-1.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                  <div className={`h-full rounded-full ${tier.barCls}`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DrAltheaVisualFormula;
