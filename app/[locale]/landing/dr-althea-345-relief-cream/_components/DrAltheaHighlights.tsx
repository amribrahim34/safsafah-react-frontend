import React from 'react';
import { ShieldCheck, Droplets, Sparkles, CheckCircle2 } from 'lucide-react';

interface DrAltheaHighlightsProps {
  lang: string;
}

/**
 * Official Dr. Althea 345 Relief Cream clinical studies & dermatological test badges
 * conducted by the Korea Institute of Dermatological Sciences (July 2025).
 */
export const DrAltheaHighlights: React.FC<DrAltheaHighlightsProps> = ({ lang }) => {
  const isAr = lang === 'ar';

  const clinicalTests = [
    {
      icon: Sparkles,
      badgeAr: 'دراسة سريرية معتمدة',
      badgeEn: 'Clinical Study Tested',
      titleAr: 'ملائم للبشرة المعرضة للحبوب',
      titleEn: 'Acne-Prone Skin Suitability',
      subAr: 'لا يسد المسام (Non-Comedogenic)',
      subEn: 'Verified Non-Comedogenic',
    },
    {
      icon: ShieldCheck,
      badgeAr: 'تجربة سريرية مكتملة',
      badgeEn: 'Clinical Trial Completed',
      titleAr: 'مختبر للتحسس على البشرة الحساسة',
      titleEn: 'Sensitive Skin Irritation Tested',
      subAr: 'تحمل عالٍ بدون تهيج',
      subEn: 'High-Tolerance Gentle Formula',
    },
    {
      icon: Droplets,
      badgeAr: 'مختبر سريرياً',
      badgeEn: 'Clinically Tested',
      titleAr: 'ترطيب متوازن للبشرة',
      titleEn: 'Skin Hydration Tested',
      subAr: 'رطوبة مريحة دون ثقل',
      subEn: 'Balanced Non-Greasy Moisture',
    },
    {
      icon: CheckCircle2,
      badgeAr: 'مختبر سريرياً',
      badgeEn: 'Clinically Tested',
      titleAr: 'تهدئة فعالة للبشرة المجهدة',
      titleEn: 'Skin Soothing Tested',
      subAr: 'يهدئ الاحمرار والانزعاج',
      subEn: 'Calms Redness & Stressed Skin',
    },
  ];

  return (
    <section className="py-12 bg-neutral-50/70 border-y border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold tracking-widest text-teal-700 uppercase">
            {isAr ? 'الاختبارات السريرية الكورية المعتمدة' : 'Official Korea Clinical Studies'}
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-neutral-900">
            {isAr
              ? 'مختبر سريرياً في معهد العلوم الجلدية بكوريا الجنوبية'
              : 'Tested by the Korea Institute of Dermatological Sciences'}
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-neutral-500">
            {isAr
              ? 'نتائج اختبارات رسمية للبشرة الحساسة والمعرضة للحبوب (يوليو 2025)'
              : 'Official dermatological testing for acne-prone & sensitive skin (July 2025)'}
          </p>
          <div className="mt-3 mx-auto w-12 h-1 bg-teal-600 rounded-full" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {clinicalTests.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-4 sm:p-6 border border-neutral-100 shadow-xs hover:shadow-md hover:border-teal-100 transition-all duration-300 flex flex-col items-center text-center"
              >
                <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mb-3">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-emerald-50 text-emerald-700 mb-2">
                  {isAr ? item.badgeAr : item.badgeEn}
                </span>
                <h3 className="text-xs sm:text-base font-extrabold text-neutral-900 leading-snug">
                  {isAr ? item.titleAr : item.titleEn}
                </h3>
                <p className="text-[11px] sm:text-xs text-neutral-500 mt-1.5">
                  {isAr ? item.subAr : item.subEn}
                </p>
              </div>
            );
          })}
        </div>

        {/* Official Highlights Banner */}
        <div className="mt-8 p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-teal-900 to-teal-800 text-white shadow-lg grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-x divide-white/10 rtl:divide-x-reverse">
          <div>
            <div className="text-2xl sm:text-3xl font-black text-teal-200" dir="ltr">
              3-4-5
            </div>
            <div className="text-xs text-teal-100/80 mt-1">
              {isAr ? 'توازن علاجي ثلاثي المفعول' : 'Blemish · Nourish · Soothe'}
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-teal-200" dir="ltr">
              0%
            </div>
            <div className="text-xs text-teal-100/80 mt-1">
              {isAr ? 'زيوت مضافة أو زيوت عطرية' : 'Added Oils or Essential Oils'}
            </div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-black text-teal-200">
              {isAr ? 'لا يسد المسام' : 'Non-Comedogenic'}
            </div>
            <div className="text-xs text-teal-100/80 mt-1">
              {isAr ? 'آمن للبشرة المعرضة للحبوب' : 'Clinically Acne-Prone Safe'}
            </div>
          </div>
          <div>
            <div className="text-2xl sm:text-3xl font-black text-teal-200" dir="ltr">
              50ml
            </div>
            <div className="text-xs text-teal-100/80 mt-1">
              {isAr ? 'صنع في كوريا الجنوبية' : 'Made in South Korea'}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DrAltheaHighlights;
