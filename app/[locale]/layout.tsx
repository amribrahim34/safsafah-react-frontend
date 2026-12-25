import type { Metadata } from 'next';
import BottomTabs from '@/components/appchrome/BottomTabs';
import Footer from '@/components/footer/Footer';
import ChatWidget from '@/components/chat/ChatWidget';
import GiftWheel from '@/components/giftwheel/GiftWheel';
import { BRAND } from '@/content/brand';
import PromoParamCapture from '@/components/promo/PromoParamCapture';
import Header from '@/components/header/Header';
import AuthModal from '@/components/auth/AuthModal';
import { getSettingsServer } from '@/lib/api/server';
import { getBoxesServer } from '@/lib/api/server/boxes';
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from '@/lib/seo';
import { getFixedT } from '@/lib/i18n-helpers';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';

const metadataByLocale: Record<string, { title: string; description: string }> = {
  en: {
    title: 'Safsafah | Premium Cosmetics & Skincare',
    description:
      'Discover Safsafah – your destination for premium cosmetics and skincare products. Shop trusted brands, expert-curated routines, and the latest beauty essentials. Enjoy fast delivery and exclusive deals every day.',
  },
  ar: {
    title: 'صفصافة | مستحضرات التجميل والعناية بالبشرة',
    description:
      'اكتشفي صفصافة – وجهتك المثالية لأفضل مستحضرات التجميل والعناية بالبشرة. تسوّقي من أشهر الماركات، وروتينات العناية المختارة بعناية، وأحدث منتجات الجمال. استمتعي بتوصيل سريع وعروض حصرية يومية.',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getFixedT(locale, 'common');
  const meta = metadataByLocale[locale] ?? metadataByLocale['en'];
  const brandSuffix = t('homeLayout.safsafah');

  return {
    metadataBase: new URL(BASE_URL),
    title: {
      template: `%s | ${brandSuffix}`,
      default: meta.title,
    },
    description: meta.description,
  };
}

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{
    locale: string;
  }>;
};

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale } = await params;
  const [settings, { boxes }] = await Promise.all([getSettingsServer(), getBoxesServer()]);
  // One object with @graph, not a top-level array: some scripts in visitors' browsers read
  // `@context` straight off each JSON-LD block and crash on an array.
  const siteJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [buildOrganizationJsonLd(settings), buildWebSiteJsonLd(locale)].map(
      (node) => ({ ...node, '@context': undefined }),
    ),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(siteJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <PromoParamCapture />
      <Header brand={BRAND} showBoxes={boxes.length > 0} />
      {children}
      <Footer brand={BRAND} settings={settings} />
      <BottomTabs />
      <GiftWheel enabled={settings.giftWheelEnabled !== false} />
      <ChatWidget whatsapp={settings.whatsapp} />
      <AuthModal />
    </>
  );
}

// Generate static params for known locales
export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'ar' },
  ];
}
