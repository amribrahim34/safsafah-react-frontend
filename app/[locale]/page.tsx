import type { Metadata } from "next";
import { BRAND } from "@/content/brand";
import { buildAlternates } from "@/lib/seo";
import { getBrandsServer } from "@/lib/api/server/brands";
import { getCategoriesTreeServer } from "@/lib/api/server/collections";
import { collectionViewAllPath, findSlugById } from "@/lib/home-links";
// import { COPY } from "@/content/copy";

import ClientWrapper from "@/components/ClientWrapper";
import MoreBanners from "./_components/MoreBanners";
import ResponsiveBanner from "./_components/ResponsiveBanner";
import NewArrivals from "./_components/NewArrivals";
import BestSellers from "./_components/BestSellers";
import CategoriesSection from "./_components/CategoriesSection";
import BrandsSection from "./_components/BrandsSection";
import HomeProductSection from "./_components/HomeProductSection";
import PopularSearches from "./_components/PopularSearches";
import ShopByType from "./_components/ShopByType";
import TrustSignals from "@/components/trust/TrustSignals";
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
  const [brands, categoryTree] = await Promise.all([getBrandsServer(), getCategoriesTreeServer()]);
  const brandPath = (id: number) => collectionViewAllPath('brand', id, brands.find((b) => b.id === id)?.slug);
  const categoryPath = (id: number) => collectionViewAllPath('category', id, findSlugById(categoryTree, id));
  const leylakPath = brandPath(2);
  const cosrxPath = brandPath(4);
  const category9Path = categoryPath(9);
  const category18Path = categoryPath(18);
  const category22Path = categoryPath(22);
  const category33Path = categoryPath(33);

  return (
    <ClientWrapper lang={lang} className="">
      <section className="mx-1 sm:mx-2 lg:mx-5">
        <h1 className="sr-only">
          {t('homePage.safsafahPremiumSkincareCosmetics')}
        </h1>
        {/* Reassurance for first-time buyers: official distributors, cash on delivery, returns, delivery time */}
        <TrustSignals variant="strip" lang={lang} className="mt-4 mb-2" />
        {/* Server-rendered content */}
        <HomeProductSection
          titleKey="homeSections.brandLeylak.title"
          viewAllKey="homeSections.brandLeylak.viewAll"
          filters={{ brandIds: [2] }}
          viewAllPath={leylakPath}
          lang={lang}
          brand={BRAND}
        />
      </section>
      <MoreBanners />
      <section className="mx-1 sm:mx-2 lg:mx-5">
        <NewArrivals brand={BRAND} lang={lang} />
        <section id="categories">
          <CategoriesSection lang={lang} />
        </section>
        <PopularSearches lang={lang} brand={BRAND} />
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
        <HomeProductSection
          titleKey="homeSections.category18.title"
          viewAllKey="homeSections.category18.viewAll"
          filters={{ categoryIds: [18] }}
          viewAllPath={category18Path}
          lang={lang}
          brand={BRAND}
        />
        <HomeProductSection
          titleKey="homeSections.category33.title"
          viewAllKey="homeSections.category33.viewAll"
          filters={{ categoryIds: [33] }}
          viewAllPath={category33Path}
          lang={lang}
          brand={BRAND}
        />
        <SourcingCallout lang={lang} className="mt-6" />
        <section id="brands">
          <BrandsSection lang={lang} />
        </section>
      </section>
      <ResponsiveBanner
        id="banner_2"
        href={`/${lang}/catalog`}
        mobileSrc="/banners/routine-banner-mobile.jpg"
        desktopSrc="/banners/routine-banner-desktop.jpg"
        alt={
          t('homePage.yourCompleteRoutineIn3')
        }
      />
      <section className="mx-1 sm:mx-2 lg:mx-5">
        <HomeProductSection
          titleKey="homeSections.category9.title"
          viewAllKey="homeSections.category9.viewAll"
          filters={{ categoryIds: [9] }}
          viewAllPath={category9Path}
          lang={lang}
          brand={BRAND}
        />
        <ShopByType lang={lang} />
        <HomeProductSection
          titleKey="homeSections.brandCosrx.title"
          viewAllKey="homeSections.brandCosrx.viewAll"
          filters={{ brandIds: [4] }}
          viewAllPath={cosrxPath}
          lang={lang}
          brand={BRAND}
        />
        <HomeProductSection
          titleKey="homeSections.category22.title"
          viewAllKey="homeSections.category22.viewAll"
          filters={{ categoryIds: [22] }}
          viewAllPath={category22Path}
          lang={lang}
          brand={BRAND}
        />
        <section id="bestsellers">
          <BestSellers brand={BRAND} lang={lang} />
        </section>
        
        

        {/* <Newsletter brand={BRAND} lang={lang} copy={COPY[lang as keyof typeof COPY]} /> */}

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
