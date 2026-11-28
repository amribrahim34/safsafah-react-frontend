import React from 'react';
import { Ban, ShieldCheck, Layers, Sparkles, FlaskConical, ChevronDown } from 'lucide-react';

interface DrAltheaUsageAndPurityProps {
  lang: string;
}

const OFFICIAL_INCI_LIST = [
  'Aqua (Water)',
  'Melaleuca Alternifolia (Tea Tree) Leaf Water',
  'Propanediol',
  'Glycerin',
  '1,2-Hexanediol',
  'Hydrogenated Polydecene',
  'Vinyl Dimethicone',
  'C14-22 Alcohols',
  'Niacinamide',
  'Caprylic/Capric Triglyceride',
  'Panthenol',
  'Dicaprylyl Carbonate',
  'Butylene Glycol',
  'Ammonium Acryloyldimethyltaurate/Vp Copolymer',
  'Caprylyl Methicone',
  'Polymethylsilsesquioxane',
  'C12-20 Alkyl Glucoside',
  'Hydroxyacetophenone',
  'Acrylates/C10-30 Alkyl Acrylate Crosspolymer',
  'Polyquaternium-51',
  'Ethylhexylglycerin',
  'Tromethamine',
  'Sodium Hyaluronate',
  'Sodium Stearoyl Glutamate',
  'Coptis Japonica Root Extract',
  'Centella Asiatica Leaf Water',
  'Beta-Glucan',
  'Resveratrol',
  'Hydrolyzed Hyaluronic Acid',
  'Camellia Sinensis Leaf Water',
  'Tocopherol',
  'Madecassoside',
  'Sodium Dna',
  'Centella Asiatica Extract',
  'Ceramide Np',
  'Tannic Acid',
  'Disodium Edta',
  'Sodium Phytate',
];

/**
 * Official Dr. Althea 345 application guide (Daily Moisturizer + Retinoid Sandwich Method),
 * Purity Standards (No Added/Essential Oils, Non-Comedogenic), and full INCI list
 * sourced from doctoraltheaglobal.com/products/345-relief-cream.
 */
export const DrAltheaUsageAndPurity: React.FC<DrAltheaUsageAndPurityProps> = ({ lang }) => {
  const isAr = lang === 'ar';

  const freeFromItems = [
    { labelAr: '0% زيوت مضافة', labelEn: '0% Added Oils' },
    { labelAr: '0% زيوت عطرية', labelEn: '0% Essential Oils' },
    { labelAr: 'خالٍ من العطور', labelEn: 'Fragrance-Free' },
    { labelAr: 'ملمس غير لزج', labelEn: 'Non-Sticky Finish' },
  ];

  const sandwichLayers = [
    {
      step: '1',
      titleAr: 'طبقة أولى: كريم 345 ريليف',
      titleEn: 'Layer 1: 345 Relief Cream',
      subAr: 'طبقة خفيفة لتهدئة وحماية البشرة',
      subEn: 'Light cushioning layer',
      cls: 'bg-teal-50 border-teal-200 text-teal-900',
    },
    {
      step: '2',
      titleAr: 'الوسط: الريتينول أو الأحماض',
      titleEn: 'Middle: Retinoid / Strong Active',
      subAr: 'مفعول علاجي بدون لسعة أو تقشير',
      subEn: 'Active treatment without sting',
      cls: 'bg-amber-50 border-amber-200 text-amber-900',
    },
    {
      step: '3',
      titleAr: 'طبقة أخيرة: كريم 345 ريليف',
      titleEn: 'Layer 2: 345 Relief Cream',
      subAr: 'لحبس الترطيب ودعم الحاجز الواقي',
      subEn: 'Seals moisture & supports barrier',
      cls: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    },
  ];

  return (
    <section className="py-12 bg-white border-t border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Card 1: Official Retinoid Sandwich Method & Daily Application */}
          <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-teal-50/60 via-white to-stone-50 border border-teal-100 p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-teal-100/80 text-teal-800 mb-3">
                <Layers className="w-3.5 h-3.5" />
                {isAr ? 'طريقتا الاستخدام الرسميتان من دكتور ألثيا' : 'Official Dr. Althea Application'}
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-900">
                {isAr
                  ? 'طريقة الاستخدام اليومية وطريقة «الساندويتش» مع الريتينول'
                  : 'Daily Routine & The Official Retinoid Sandwich Method'}
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                {isAr
                  ? 'يمكنك استخدامه كخطوة ترطيب أخيرة صباحاً ومساءً بالضغط اللطيف حتى الامتصاص، أو اتباع طريقة الساندويتش عند استخدام الريتينول:'
                  : 'Use as your final daily moisturizing step AM & PM by pressing gently until absorbed, or layer with strong actives like retinoids:'}
              </p>
            </div>

            <div className="mt-5 space-y-2.5">
              {sandwichLayers.map((layer) => (
                <div
                  key={layer.step}
                  className={`rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 ${layer.cls}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-white/90 text-xs font-black flex items-center justify-center shrink-0 shadow-2xs">
                      {layer.step}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-extrabold leading-tight">
                        {isAr ? layer.titleAr : layer.titleEn}
                      </div>
                      <div className="text-[11px] opacity-80 mt-0.5">
                        {isAr ? layer.subAr : layer.subEn}
                      </div>
                    </div>
                  </div>
                  <Sparkles className="w-4 h-4 opacity-60 shrink-0" />
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Official Clean Formula Standards */}
          <div className="lg:col-span-5 rounded-3xl bg-stone-50/70 border border-neutral-200/80 p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-100/80 text-emerald-800 mb-3">
                <ShieldCheck className="w-3.5 h-3.5" />
                {isAr ? 'نقاء التركيبة الرسمية' : 'Official Purity Standards'}
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-neutral-900">
                {isAr ? 'عناية خفيفة بدون أي زيوت مهيجة' : 'Zero Added Oils · High Tolerance'}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-6">
              {freeFromItems.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white border border-neutral-200/70 p-3.5 flex items-center gap-2.5 shadow-2xs"
                >
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
                    {idx < 3 ? <Ban className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                  </div>
                  <span className="text-xs sm:text-sm font-extrabold text-neutral-800">
                    {isAr ? item.labelAr : item.labelEn}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Collapsible Full Official INCI List */}
        <details className="group rounded-2xl bg-neutral-50/80 border border-neutral-200/80 px-5 py-4">
          <summary className="list-none cursor-pointer flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-neutral-800 select-none">
            <span className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-teal-700 shrink-0" />
              <span>
                {isAr
                  ? 'قائمة المكونات الكاملة الرسمية من دكتور ألثيا (INCI Formula)'
                  : 'Full Official Dr. Althea Ingredient List (INCI)'}
              </span>
            </span>
            <ChevronDown className="w-4 h-4 text-neutral-500 transition-transform duration-200 group-open:rotate-180 shrink-0" />
          </summary>
          <div className="mt-3 pt-3 border-t border-neutral-200/70 flex flex-wrap gap-1.5" dir="ltr">
            {OFFICIAL_INCI_LIST.map((ing) => (
              <span
                key={ing}
                className="px-2.5 py-1 rounded-lg bg-white border border-neutral-200/80 text-[11px] font-medium text-neutral-700"
              >
                {ing}
              </span>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
};

export default DrAltheaUsageAndPurity;
