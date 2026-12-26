import type { Metadata } from "next";
import { BRAND } from "@/content/brand";
import { buildAlternates } from "@/lib/seo";
import { getAllBrandsServer, getCategoriesTreeServer } from "@/lib/api/server/collections";
import { resolveHomeProductSections } from "@/lib/home-links";

import ClientWrapper from "@/components/ClientWrapper";
import MoreBanners from "./_components/MoreBanners";
import ResponsiveBanner from "./_components/ResponsiveBanner";
import NewArrivals from "./_components/NewArrivals";
import BestSellers from "./_components/BestSellers";
import CategoriesSection from "./_components/CategoriesSection";
import BrandsSection from "./_components/BrandsSection";
import HomeProductSection from "./_components/HomeProductSection";
import ShopByType from "./_components/ShopByType";
import TrustSignals from "@/components/trust/TrustSignals";
import { earliestDate, isChristmasSeason } from "@/lib/boxes";
import { getBoxesServer } from "@/lib/api/server/boxes";
import SourcingCallout from "@/components/trust/SourcingCallout";
import { getFixedT } from '@/lib/i18n-helpers';


type PageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = getFixedT(locale, 'common');
  return {
    title: t('homePage.safsafahPremiumCosmeticsSkincare'),
    description: t('homePage.discoverSafsafahYourDestinationFor'),
    alternates: buildAlternates(locale, ''),
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function Home({ params }: PageProps) {
  const { locale } = await params;
  const lang = (locale === 'en' || locale === 'ar') ? locale : 'ar';
  const t = getFixedT(lang, 'common');

  // "View all" links go to the indexable /brand and /category pages, so the homepage passes
  // link equity to them. They fall back to the noindex /catalog filter only if no slug is known.
  const [brands, categoryTree, { boxes, meta }] = await Promise.all([
    getAllBrandsServer(),
    getCategoriesTreeServer(),
    getBoxesServer(),
  ]);
  const sections = resolveHomeProductSections(brands, categoryTree);

  // Hidden while no box is on sale. While an order can still make Christmas it replaces the hero;
  // for the rest of the year it sits further down, away from the hero.
  const christmas = isChristmasSeason(earliestDate(meta.minLeadDays));
  const bannerArt = `/banners/gift-${christmas ? 'christmas' : 'everyday'}`;
  const giftBanner = boxes.length > 0 && (
    <ResponsiveBanner
      id="gift_banner"
      href={`/${lang}/boxes`}
      mobileSrc={`${bannerArt}-mobile-${lang}.jpg`}
      desktopSrc={`${bannerArt}-desktop-${lang}.jpg`}
      alt={getFixedT(lang, 'boxes')(christmas ? 'banner.christmasTitle' : 'banner.title')}
      eager={christmas}
    />
  );

  const renderSection = (key: keyof typeof sections) => {
    const section = sections[key];
    return (
      <HomeProductSection
        key={section.key}
        titleKey={section.titleKey}
        viewAllKey={section.viewAllKey}
        filters={section.filters}
        viewAllPath={section.viewAllPath}
        lang={lang}
        brand={BRAND}
      />
    );
  };

  return (
    <ClientWrapper
      lang={lang}
      className=""
      hero={christmas ? giftBanner : null}
    >
      <section className="mx-1 sm:mx-2 lg:mx-5">
        <h1 className="sr-only">
          {t('homePage.safsafahPremiumSkincareCosmetics')}
        </h1>
        {/* Reassurance for first-time buyers: trusted sources, cash on delivery, returns, delivery time */}
        <TrustSignals variant="strip" lang={lang} className="mt-4 mb-2" />
        {/* 1. مرطبات الشتاء */}
        {renderSection('winterMoisturizers')}
        <NewArrivals brand={BRAND} lang={lang} />
        {!christmas && giftBanner}
      </section>
      <MoreBanners />
      <section className="mx-1 sm:mx-2 lg:mx-5">
        <section id="categories">
          <CategoriesSection lang={lang} />
        </section>
        {/* 2. واقي الشمس */}
        {renderSection('sunscreen')}
        {/* 3. الأكثر طلباً من أنوا (Anua) */}
        {renderSection('anua')}
      </section>
      <ResponsiveBanner
        id="banner_1"
        href={`/${lang}/catalog`}
        mobileSrc="/banners/skin-concerns-mobile.jpg"
        desktopSrc="/banners/skin-concerns-desktop.jpg"
        alt={
          t('homePage.haveASkinConcernWe')
        }
      />
      <section className="mx-1 sm:mx-2 lg:mx-5">
        {/* 4. غسولات الوجه */}
        {renderSection('facialCleansers')}
        {/* 5. التونر */}
        {renderSection('toners')}
        {/* 6. السيروم والأمبول */}
        {renderSection('serumsAmpoules')}
        <SourcingCallout lang={lang} className="mt-6" />
        <section id="brands">
          <BrandsSection lang={lang} />
        </section>
        {/* 7. ماسكات وعلاجات الشعر */}
        {renderSection('hairTreatments')}
        {/* 8. منتجات أدفانسد كلينيكالز (Advanced Clinicals) */}
        {renderSection('advancedClinicals')}
      </section>
      <ResponsiveBanner
        id="banner_2"
        href={`/${lang}/routines`}
        mobileSrc="/banners/routine-banner-mobile.jpg"
        desktopSrc="/banners/routine-banner-desktop.jpg"
        alt={
          t('homePage.yourCompleteRoutineIn3')
        }
      />
      <section className="mx-1 sm:mx-2 lg:mx-5">
        {/* 9. العناية بمنطقة العين */}
        {renderSection('eyeCare')}
        <ShopByType lang={lang} />
        {/* 10. علاج الحبوب */}
        {renderSection('acneCare')}
        {/* 11. بوكسات ومجموعات العناية */}
        {renderSection('skincareSets')}
        {/* 12. ترطيب الجسم */}
        {renderSection('bodyMoisturizers')}
        <section id="bestsellers">
          <BestSellers brand={BRAND} lang={lang} />
        </section>
      </section>
    </ClientWrapper>
  );
}

// Generate static params for known locales
export async function generateStaticParams() {
  return [
    { locale: 'en' },
    { locale: 'ar' },
  ];
}
