import { BookOpen, Sparkles } from 'lucide-react';
import { stripHtmlAndDecodeEntities } from '@/lib/seo';
import { getFixedT } from '@/lib/i18n-helpers';

interface EditorialBuyingGuideProps {
  entityName: string;
  howItWorks?: string | null;
  usageTips?: string | null;
  locale: 'ar' | 'en';
}

function cleanPreservingLines(raw?: string | null): string {
  if (!raw) return '';
  return raw
    .split(/\r?\n/)
    .map((line) => stripHtmlAndDecodeEntities(line))
    .filter((line) => line.length > 0)
    .join('\n\n');
}

export default function EditorialBuyingGuide({
  entityName,
  howItWorks,
  usageTips,
  locale,
}: EditorialBuyingGuideProps) {
  const isAr = locale === 'ar';
  const t = getFixedT(locale, 'seoLanding');
  const cleanHowItWorks = cleanPreservingLines(howItWorks);
  const cleanUsageTips = cleanPreservingLines(usageTips);

  if (!cleanHowItWorks && !cleanUsageTips) return null;

  return (
    <section
      className="mt-10"
      aria-labelledby="buying-guide-heading"
    >
      <h2
        id="buying-guide-heading"
        className="text-xl sm:text-2xl font-extrabold text-[#2C2C2C] mb-4"
      >
        {isAr ? `دليل الاستخدام والفوائد: ${entityName}` : `${entityName}: How It Works & Usage Guide`}
      </h2>

      <div
        className={`grid grid-cols-1 ${
          cleanHowItWorks && cleanUsageTips ? 'md:grid-cols-2' : ''
        } gap-4`}
      >
        {cleanHowItWorks && (
          <article className="rounded-2xl border border-neutral-200 bg-[#FAF7F2] p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#007F75]/10 text-[#007F75]">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-base sm:text-lg font-bold text-[#2C2C2C]">
                {t('editorialBuyingGuide.howItWorks')}
              </h3>
            </div>
            <p className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-[#2C2C2C]/85">
              {cleanHowItWorks}
            </p>
          </article>
        )}

        {cleanUsageTips && (
          <article className="rounded-2xl border border-[#8DA78A]/35 bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8DA78A]/20 text-[#288880]">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-base sm:text-lg font-bold text-[#2C2C2C]">
                {t('editorialBuyingGuide.usageTipsBestPractices')}
              </h3>
            </div>
            <p className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-[#2C2C2C]/85">
              {cleanUsageTips}
            </p>
          </article>
        )}
      </div>
    </section>
  );
}
