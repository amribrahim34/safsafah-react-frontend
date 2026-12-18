import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { getSettingsServer } from '@/lib/api/server';
import { buildAlternates, INDEX_ROBOTS } from '@/lib/seo';
import { COLLABORATE_APPLY_PATH, COLLABORATE_PATH, COLLABORATOR_DASHBOARD_PATH, getCollaborateCopy } from '@/lib/collaborate';
import { dirFor, ogLocaleFor } from '@/lib/locale-codes';
import { getLocalizedPath } from '@/lib/localized-path';
import CodeTicket from './_components/CodeTicket';
import DashboardPreview from './_components/DashboardPreview';

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

const asLang = (locale: string): 'ar' | 'en' => (locale === 'en' ? 'en' : 'ar');

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const lang = asLang(locale);
  const { meta } = getCollaborateCopy(lang);

  return {
    title: meta.title,
    description: meta.description,
    alternates: buildAlternates(lang, COLLABORATE_PATH),
    robots: INDEX_ROBOTS,
    openGraph: {
      type: 'website',
      title: meta.title,
      description: meta.description,
      url: `${BASE_URL}/${lang}${COLLABORATE_PATH}`,
      siteName: meta.siteName,
      locale: ogLocaleFor(lang === 'ar'),
      images: [{ url: `${BASE_URL}/hero/hero2.jpeg`, width: 1344, height: 768 }],
    },
  };
}

const BUTTON_BASE =
  'inline-flex min-h-12 items-center justify-center rounded-full px-6 py-3 text-base font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2';

export default async function CollaboratePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = asLang(locale);
  const dir = dirFor(lang === 'ar');
  const t = getCollaborateCopy(lang);
  const nf = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US');

  const settings = await getSettingsServer().catch(() => null);
  const whatsapp = settings?.whatsapp?.replace(/\D/g, '') ?? '';
  const email = settings?.email ?? null;
  const phone = settings?.mobile ?? null;

  const applyHref = getLocalizedPath(COLLABORATE_APPLY_PATH, lang);
  const dashboardHref = getLocalizedPath(COLLABORATOR_DASHBOARD_PATH, lang);
  // Questions go to WhatsApp when a number is configured, otherwise to the contact form.
  const questionHref = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(t.cta.whatsappMessage)}`
    : getLocalizedPath('/contact', lang);

  return (
    <div className="bg-white text-neutral-900" dir={dir}>
      <main>
        {/* Hero */}
        <section className="bg-[#0F3D39] text-white">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 md:grid-cols-12 md:gap-10 md:py-16">
            <div className="md:col-span-6">
              <h1 className="text-balance text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {t.hero.title}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
                {t.hero.body}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href={applyHref}
                  className={`${BUTTON_BASE} bg-[#EADBC0] text-[#0F3D39] hover:bg-white focus-visible:outline-white`}
                >
                  {t.hero.apply}
                </Link>
                <a
                  href="#how-it-works"
                  className={`${BUTTON_BASE} border border-white/40 text-white hover:bg-white/10 focus-visible:outline-white`}
                >
                  {t.hero.howItWorks}
                </a>
              </div>
              <p className="mt-5 text-sm">
                <Link href={dashboardHref} className="font-semibold text-white/85 underline underline-offset-4 hover:text-white">
                  {t.hero.dashboard}
                </Link>
              </p>
            </div>

            <div className="relative md:col-span-6">
              <div className="relative aspect-[5/4] overflow-hidden rounded-3xl sm:aspect-[16/11]">
                <Image
                  src="/hero/hero2.jpeg"
                  alt={t.hero.imageAlt}
                  fill
                  priority
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover object-[28%_center]"
                />
              </div>
              <div className="relative z-10 -mt-12 flex justify-end px-4 sm:absolute sm:-bottom-6 sm:end-6 sm:mt-0 sm:px-0">
                <CodeTicket t={t.hero.ticket} />
              </div>
            </div>
          </div>
        </section>

        {/* How it works: a real sequence, so the steps are numbered */}
        <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 md:py-20">
          <h2 className="text-2xl font-extrabold text-[#0F3D39] md:text-3xl">{t.how.title}</h2>
          <p className="mt-2 text-neutral-700">{t.how.intro}</p>
          <ol className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {t.how.steps.map((step, i) => (
              <li key={step.title} className="border-t-2 border-[#007F75] pt-4">
                <span className="text-4xl font-black text-[#007F75]" aria-hidden="true">
                  {nf.format(i + 1)}
                </span>
                <h3 className="mt-2 text-lg font-extrabold">{step.title}</h3>
                <p className="mt-1.5 leading-relaxed text-neutral-700">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Benefits */}
        <section className="mx-auto max-w-7xl px-4 pb-14 md:pb-20">
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12">
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl md:col-span-5 md:aspect-[4/5]">
              <Image
                src="/hero/hero1.jpeg"
                alt={t.benefits.imageAlt}
                fill
                sizes="(min-width: 768px) 40vw, 100vw"
                className="object-cover object-[55%_center]"
              />
            </div>
            <div className="md:col-span-7">
              <h2 className="text-2xl font-extrabold text-[#0F3D39] md:text-3xl">{t.benefits.title}</h2>
              <ul className="mt-6 space-y-5">
                {t.benefits.items.map((item) => (
                  <li key={item.title} className="flex gap-4">
                    <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#C99A3B]" aria-hidden="true" />
                    <div>
                      <h3 className="text-lg font-extrabold">{item.title}</h3>
                      <p className="mt-1 leading-relaxed text-neutral-700">{item.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Dashboard preview */}
        <section className="bg-[#EADBC0]/55">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-14 md:grid-cols-12 md:gap-12 md:py-20">
            <div className="md:col-span-5">
              <h2 className="text-2xl font-extrabold text-[#0F3D39] md:text-3xl">{t.dashboard.title}</h2>
              <p className="mt-3 leading-relaxed text-neutral-800">{t.dashboard.body}</p>
            </div>
            <div className="md:col-span-7">
              <DashboardPreview t={t.dashboard} lang={lang} />
            </div>
          </div>
        </section>

        {/* Who it's for */}
        <section className="mx-auto max-w-7xl px-4 py-14 md:py-20">
          <h2 className="text-2xl font-extrabold text-[#0F3D39] md:text-3xl">{t.who.title}</h2>
          <ul className="mt-6 grid gap-6 md:grid-cols-3">
            {t.who.items.map((item) => (
              <li key={item.title} className="rounded-3xl border border-neutral-200 p-5">
                <h3 className="text-lg font-extrabold">{item.title}</h3>
                <p className="mt-1.5 leading-relaxed text-neutral-700">{item.body}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-3xl border border-[#007F75]/25 bg-[#007F75]/[0.06] p-5 md:p-6">
            <h3 className="text-lg font-extrabold text-[#0F3D39]">{t.who.promiseTitle}</h3>
            <p className="mt-1.5 max-w-3xl leading-relaxed text-neutral-800">{t.who.promiseBody}</p>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-4xl px-4 pb-14 md:pb-20">
          <h2 className="text-2xl font-extrabold text-[#0F3D39] md:text-3xl">{t.faq.title}</h2>
          <div className="mt-6 divide-y divide-neutral-200 border-y border-neutral-200">
            {t.faq.items.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#007F75] [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span
                    className="text-2xl font-normal leading-none text-[#007F75] transition-transform group-open:rotate-45 motion-reduce:transition-none"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-3xl leading-relaxed text-neutral-700">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Closing call to action */}
        <section className="mx-auto max-w-7xl px-4 pb-14 md:pb-20">
          <div className="grid grid-cols-1 overflow-hidden rounded-3xl bg-[#0F3D39] text-white md:grid-cols-12">
            <div className="p-6 sm:p-10 md:col-span-7">
              <h2 className="text-2xl font-black md:text-3xl">{t.cta.title}</h2>
              <p className="mt-3 max-w-xl leading-relaxed text-white/85">{t.cta.body}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={applyHref}
                  className={`${BUTTON_BASE} bg-[#EADBC0] text-[#0F3D39] hover:bg-white focus-visible:outline-white`}
                >
                  {t.cta.apply}
                </Link>
                <a
                  href={questionHref}
                  {...(whatsapp ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className={`${BUTTON_BASE} border border-white/40 text-white hover:bg-white/10 focus-visible:outline-white`}
                >
                  {t.cta.question}
                </a>
              </div>
              {(email || phone) && (
                <ul className="mt-6 space-y-1 text-sm text-white/85">
                  {email && (
                    <li>
                      {t.cta.email}: <a href={`mailto:${email}`} dir="ltr" className="font-semibold underline underline-offset-4">{email}</a>
                    </li>
                  )}
                  {phone && (
                    <li>
                      {t.cta.phone}: <a href={`tel:${phone.replace(/\s/g, '')}`} dir="ltr" className="font-semibold underline underline-offset-4">{phone}</a>
                    </li>
                  )}
                </ul>
              )}
            </div>
            <div className="relative hidden min-h-72 md:col-span-5 md:block">
              <Image
                src="/products/acids-serum-1.jpg"
                alt={t.cta.imageAlt}
                fill
                sizes="40vw"
                className="object-cover object-[50%_60%]"
              />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
