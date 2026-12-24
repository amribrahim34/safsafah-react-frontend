import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getSettingsServer } from '@/lib/api/server';
import { buildAlternates, INDEX_ROBOTS } from '@/lib/seo';
import { SOURCING_PATH, getTrustCopy } from '@/lib/trust';
import TrustSignals from '@/components/trust/TrustSignals';
import { dirFor, ogLocaleFor } from '@/lib/locale-codes';
import { getFixedT } from '@/lib/i18n-helpers';

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale === 'en' ? 'en' : 'ar';
  const t = getFixedT(lang, 'common');
  const { sourcing } = getTrustCopy(lang);
  const title = sourcing.title;
  const description = sourcing.metaDescription;

  return {
    title,
    description,
    alternates: buildAlternates(lang, SOURCING_PATH),
    robots: INDEX_ROBOTS,
    openGraph: {
      type: 'website',
      title,
      description,
      url: `${BASE_URL}/${lang}${SOURCING_PATH}`,
      siteName: t('howwechoosesuppliersPage.siteName'),
      locale: ogLocaleFor(lang === 'ar'),
    },
  };
}

// ---- How we choose our suppliers (Server Component for 100% SSR language fidelity) ----
export default async function HowWeChooseSuppliers({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = locale === 'en' ? 'en' : 'ar';
  const dir = dirFor(lang === 'ar');
  const { sourcing: t } = getTrustCopy(lang);

  const siteSettings = await getSettingsServer();
  const email = siteSettings?.email || null;
  const phone = siteSettings?.mobile || null;

  const updated = new Date('2026-12-24').toLocaleDateString(
    lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB',
    { day: '2-digit', month: 'short', year: 'numeric' }
  );

  return (
    <div className="min-h-screen bg-white text-neutral-900" dir={dir}>
      <main className="max-w-4xl mx-auto px-4 py-8">
        <header className="mb-6">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">{t.title}</h1>
          <div className="text-sm text-neutral-600 mt-1">
            {t.lastUpdated} <span className="font-medium text-neutral-900">{updated}</span>
          </div>
        </header>

        <section className="rounded-3xl p-5 md:p-6 bg-neutral-50 mb-6 shadow-sm">
          <h2 className="text-lg md:text-xl font-extrabold">{t.introTitle}</h2>
          <p className="text-neutral-700 mt-2 leading-relaxed">{t.introBody}</p>
        </section>

        <div className="space-y-5">
          {/* The rule */}
          <article className="rounded-3xl p-5 md:p-6 bg-[#007F75]/[0.06] border border-[#007F75]/25">
            <h3 className="text-base md:text-lg font-extrabold mb-2">{t.ruleTitle}</h3>
            <p className="text-neutral-800 leading-relaxed text-base md:text-lg font-semibold">{t.ruleBody}</p>
          </article>

          {/* How we check */}
          <article className="rounded-3xl p-5 md:p-6 bg-white shadow-sm">
            <h3 className="text-base md:text-lg font-extrabold mb-4">{t.stepsTitle}</h3>
            <ol className="space-y-4">
              {t.steps.map((step, i) => (
                <li key={i} className="flex items-start gap-4">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#007F75] text-white font-extrabold"
                    aria-hidden="true"
                  >
                    {(i + 1).toLocaleString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US')}
                  </span>
                  <div>
                    <div className="font-bold">{step.title}</div>
                    <p className="text-neutral-700 leading-relaxed mt-1">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </article>

          {/* Check it yourself */}
          <article className="rounded-3xl p-5 md:p-6 bg-white shadow-sm">
            <h3 className="text-base md:text-lg font-extrabold mb-2">{t.verifyTitle}</h3>
            <p className="text-neutral-700 leading-relaxed">{t.verifyBody}</p>
          </article>

          {/* What you can count on */}
          <article className="rounded-3xl p-5 md:p-6 bg-white shadow-sm">
            <h3 className="text-base md:text-lg font-extrabold mb-3">{t.countOnTitle}</h3>
            <TrustSignals
              lang={lang}
              variant="list"
              items={['distributor', 'cod', 'returns', 'delivery']}
              showHeading={false}
              showLink={false}
              bare
            />
            <p className="mt-4 text-sm flex flex-wrap gap-x-5 gap-y-1">
              <Link href={`/${lang}/refund-policy`} className="font-semibold text-[#007F75] hover:underline">
                {t.links.refund}
              </Link>
              <Link href={`/${lang}/shipping-policy`} className="font-semibold text-[#007F75] hover:underline">
                {t.links.shipping}
              </Link>
            </p>
          </article>

          {/* Contact */}
          {(email || phone) && (
            <article className="rounded-3xl p-5 md:p-6 bg-white shadow-sm">
              <h3 className="text-base md:text-lg font-extrabold mb-2">{t.contactTitle}</h3>
              <p className="text-neutral-700 leading-relaxed">{t.contactBody}</p>
              <ul className="mt-2 text-neutral-700 leading-relaxed space-y-1">
                {email && <li>{t.contactEmail}: <span dir="ltr">{email}</span></li>}
                {phone && <li>{t.contactPhone}: <span dir="ltr">{phone}</span></li>}
              </ul>
            </article>
          )}
        </div>
      </main>
    </div>
  );
}
