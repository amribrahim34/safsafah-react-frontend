import Link from "next/link";
import { BadgeCheck, ChevronRight } from "lucide-react";
import { getLocalizedPath } from "@/lib/localized-path";
import { SOURCING_PATH, getTrustCopy } from "@/lib/trust";
import type { BrandColors } from "@/types/models/brand";

/** "How we choose our suppliers" summary for the About page, linking to the full page. */
interface SourcingSectionProps {
  brand: Pick<BrandColors, "primary">;
  lang: "ar" | "en";
}

export default function SourcingSection({ brand, lang }: SourcingSectionProps) {
  const { sourcing: t } = getTrustCopy(lang);

  return (
    <section className="py-6 md:py-10">
      <div
        className="rounded-3xl border p-5 md:p-6"
        style={{ background: `${brand.primary}0d`, borderColor: `${brand.primary}40` }}
      >
        <div className="flex items-start gap-3">
          <BadgeCheck className="w-6 h-6 mt-0.5 shrink-0" style={{ color: brand.primary }} aria-hidden="true" />
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold">{t.title}</h2>
            <p className="mt-2 text-neutral-800 leading-relaxed font-semibold">{t.ruleBody}</p>
          </div>
        </div>

        <ol className="mt-5 grid md:grid-cols-3 gap-3">
          {t.steps.map((step, i) => (
            <li key={i} className="rounded-2xl bg-white border border-neutral-200 p-4">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white text-sm font-extrabold"
                  style={{ background: brand.primary }}
                  aria-hidden="true"
                >
                  {(i + 1).toLocaleString(lang === "ar" ? "ar-EG-u-nu-latn" : "en-US")}
                </span>
                <div className="font-bold text-sm">{step.title}</div>
              </div>
              <p className="mt-2 text-xs text-neutral-600 leading-relaxed">{step.body}</p>
            </li>
          ))}
        </ol>

        <Link
          href={getLocalizedPath(SOURCING_PATH, lang)}
          className="mt-4 inline-flex items-center gap-1 text-sm font-semibold hover:underline"
          style={{ color: brand.primary }}
        >
          {t.aboutCta}
          <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
