import Link from 'next/link';
import type { Metadata } from 'next';
import BoxList from '@/components/boxes/BoxList';
import Snowfall from '@/components/boxes/Snowfall';
import { cairoToday, isChristmasSeason } from '@/lib/boxes';
import WhatsAppLink from '@/components/boxes/WhatsAppLink';
import RetryButton from '@/components/boxes/RetryButton';
import { getBoxesServer } from '@/lib/api/server/boxes';
import { getGiftPagesServer } from '@/lib/api/server/gift-pages';
import { getSettingsServer } from '@/lib/api/server';
import { buildAlternates, INDEX_ROBOTS, NOINDEX_ROBOTS } from '@/lib/seo';
import { getFixedT } from '@/lib/i18n-helpers';

type PageProps = { params: Promise<{ locale: string }> };

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = getFixedT(locale, 'boxes');
  const { boxes } = await getBoxesServer();
  return {
    title: t('hub.metaTitle'),
    description: t('hub.metaDescription'),
    alternates: buildAlternates(locale, '/boxes'),
    // An empty page is not worth indexing.
    robots: boxes.length ? INDEX_ROBOTS : NOINDEX_ROBOTS,
  };
}

export default async function BoxesPage({ params }: PageProps) {
  const { locale } = await params;
  const lang: 'ar' | 'en' = locale === 'en' ? 'en' : 'ar';
  const t = getFixedT(lang, 'boxes');
  const [{ status, boxes }, settings, giftPages] = await Promise.all([getBoxesServer(), getSettingsServer(), getGiftPagesServer()]);
  // The gift pages are Arabic only.
  const giftLinks = lang === 'ar' ? giftPages.pages : [];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: boxes.map((box, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: lang === 'ar' ? box.nameAr : box.nameEn,
      url: `${BASE_URL}/${lang}/boxes/${box.slug}`,
    })),
  };

  const whatsappButton = (
    <WhatsAppLink number={settings.whatsapp} message={t('hub.customMessage')} className="inline-flex h-12 items-center rounded-xl bg-brand px-6 font-semibold text-white hover:bg-brand-dark">
      {t('hub.customButton')}
    </WhatsAppLink>
  );
  const notice = (title: string, text: string, action: React.ReactNode) => (
    <div className="mt-8 rounded-2xl bg-brand-mint p-6 text-center text-brand-ink">
      <h2 className="text-lg font-extrabold">{title}</h2>
      <p className="mb-4 mt-1">{text}</p>
      {action}
    </div>
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      {boxes.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />}
      {isChristmasSeason(cairoToday()) && <Snowfall />}
      <h1 className="text-2xl font-extrabold text-brand-ink md:pt-4 md:text-center md:text-4xl">{t('hub.title')}</h1>
      <p className="mt-2 max-w-xl text-neutral-700 md:mx-auto md:mt-3 md:text-center md:text-lg">{t('hub.lead')}</p>

      {giftLinks.length > 0 && (
        <nav aria-labelledby="gift-pages" className="mt-4 flex flex-wrap items-center gap-x-4 md:justify-center">
          <p id="gift-pages" className="font-bold text-brand-ink">{t('gifts.navQuestion')}</p>
          <ul className="flex flex-wrap gap-x-4">
            {giftLinks.map((page) => (
              <li key={page.slug}>
                <Link href={`/ar/gifts/${page.slug}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4">
                  {page.navLabel}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {status === 'error' ? (
        notice(t('hub.errorTitle'), t('hub.errorText'), <RetryButton label={t('hub.retry')} />)
      ) : boxes.length === 0 ? (
        notice(t('hub.emptyTitle'), t('hub.emptyText'), whatsappButton)
      ) : (
        <>
          <BoxList boxes={boxes} lang={lang} whatsapp={settings.whatsapp} />
          <div className="mt-10 flex flex-col items-start gap-3 border-t border-neutral-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-semibold text-brand-ink">{t('hub.customText')}</p>
            {whatsappButton}
          </div>
        </>
      )}
    </main>
  );
}
