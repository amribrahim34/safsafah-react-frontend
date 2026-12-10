import Link from 'next/link';
import { BadgeCheck, ChevronRight } from 'lucide-react';
import { getLocalizedPath } from '@/lib/localized-path';
import { SOURCING_PATH, getTrustCopy } from '@/lib/trust';
import { BRAND } from '@/content/brand';

/** One-line "every brand comes from its official distributor" banner that links to the full page. */
export default function SourcingCallout({ lang, className = '' }: { lang?: string | null; className?: string }) {
  const locale = lang === 'en' ? 'en' : 'ar';
  const t = getTrustCopy(locale);

  return (
    <div
      className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${className}`}
      style={{ background: `${BRAND.primary}0d`, borderColor: `${BRAND.primary}40` }}
    >
      <div className="flex items-start gap-3">
        <BadgeCheck className="w-5 h-5 mt-0.5 shrink-0" style={{ color: BRAND.primary }} aria-hidden="true" />
        <p className="text-sm font-semibold leading-relaxed">{t.sourcing.aboutTeaser}</p>
      </div>
      <Link
        href={getLocalizedPath(SOURCING_PATH, locale)}
        className="inline-flex items-center gap-1 text-sm font-semibold hover:underline shrink-0"
        style={{ color: BRAND.primary }}
      >
        {t.sourcing.aboutCta}
        <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
      </Link>
    </div>
  );
}
