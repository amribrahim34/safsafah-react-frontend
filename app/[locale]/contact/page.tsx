'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useDir } from '@/hooks/useDir';
import { getFixedT } from '@/lib/i18n-helpers';
import { BRAND } from '@/content/brand';
import { settingsService, type SiteSettings } from '@/lib/api/services';

import QuickFAQ, { type QuickFAQTranslations } from '@/components/QuickFAQ';
import ContactCards from './_components/ContactCards';
import ContactForm, { type ContactFormTranslations } from './_components/ContactForm';
import ResponseHoursPanel from './_components/ResponseHoursPanel';
import { dirFor } from '@/lib/locale-codes';

export default function ContactPage() {
  const params = useParams();
  const locale = params?.locale as string | undefined;
  const lang = (locale === 'en' || locale === 'ar') ? locale : 'ar';

  const t = getFixedT(lang, 'contact');
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);

  useDir();

  useEffect(() => {
    settingsService.getSettings().then(setSiteSettings).catch(() => {});
  }, [lang]);

  const dir = dirFor(lang === 'ar');

  return (
    <div className="min-h-screen bg-white text-neutral-900" dir={dir}>
     
      <main className="max-w-7xl mx-auto">
        <header className="px-4 pt-6 pb-4">
          <h1 className="text-2xl md:text-3xl font-extrabold">{t('pageTitle')}</h1>
          <p className="text-neutral-600 mt-1">{t('pageSubtitle')}</p>
        </header>

        <section className="px-4">
          <ContactCards
            brand={BRAND}
            t={t('contactCards', { returnObjects: true }) as { whatsapp: string; mobile: string; email: string }}
            siteSettings={siteSettings}
          />
        </section>

        <section className="px-4 py-6 md:py-8 grid md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-7">
            <ContactForm
              brand={BRAND}
              t={t('form', { returnObjects: true }) as ContactFormTranslations}
              siteSettings={siteSettings}
              lang={lang}
            />
          </div>
          <div className="md:col-span-5">
            <ResponseHoursPanel
              t={t('responseHours', { returnObjects: true }) as { title: string; hours: string; tipsTitle: string; tips: string[] }}
            />
          </div>
        </section>

        <section className="px-4 pb-10">
          <QuickFAQ t={t('faq', { returnObjects: true }) as QuickFAQTranslations} />
        </section>
      </main>

    </div>
  );
}
