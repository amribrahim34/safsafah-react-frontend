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
import TrustSignals from "@/components/trust/TrustSignals";
import SourcingCallout from "@/components/trust/SourcingCallout";


type PageProps = {
  params: Promise<{
    locale: string;
  }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale !== 'en';
  return {
    title: isAr
      ? 'صفصافة | مستحضرات تجميل ومنتجات عناية بالبشرة أصلية في مصر'
      : 'Safsafah | Premium Cosmetics & Skincare',
    description: isAr
      ? 'اكتشفي صفصافة – وجهتك المثالية لأفضل مستحضرات التجميل والعناية بالبشرة. تسوّقي من أشهر الماركات، وروتينات العناية المختارة بعناية، وأحدث منتجات الجمال. استمتعي بتوصيل سريع وعروض حصرية يومية.'
      : 'Discover Safsafah – your destination for premium cosmetics and skincare products. Shop trusted brands, expert-curated routines, and the latest beauty essentials. Enjoy fast delivery and exclusive deals every day.',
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

  // "View all" links go to the indexable /brand and /category pages, so the homepage passes
  // link equity to them. They fall back to the noindex /catalog filter only if no slug is known.
  const [brands, categoryTree] = await Promise.all([getBrandsServer(), getCategoriesTreeServer()]);
  const somebymiPath = collectionViewAllPath('brand', 3, brands.find((b) => b.id === 3)?.slug);
  const category18Path = collectionViewAllPath('category', 18, findSlugById(categoryTree, 18));
  const category22Path = collectionViewAllPath('category', 22, findSlugById(categoryTree, 22));

  return (
    <ClientWrapper lang={lang} className="">
      <section className="mx-2 lg:mx-10">
        <h1 className="sr-only">
          {lang === 'ar' 
            ? 'صفصافة - أفضل منتجات العناية بالبشرة والتجميل' 
            : 'Safsafah - Premium Skincare & Cosmetics'}
        </h1>
        {/* Reassurance for first-time buyers: official distributors, cash on delivery, returns, delivery time */}
        <TrustSignals variant="strip" lang={lang} className="mt-4 mb-2" />
        {/* Server-rendered content */}
        <HomeProductSection
          titleKey="homeSections.onSale.title"
          viewAllKey="homeSections.onSale.viewAll"
          filters={{ sale: true }}
          viewAllPath="/catalog?sale=true"
          lang={lang}
          brand={BRAND}
        />
      </section>
      <MoreBanners />
      <section className="mx-2 lg:mx-10">
        <NewArrivals brand={BRAND} lang={lang} />
        <section id="categories">
          <CategoriesSection lang={lang} />
        </section>
        <HomeProductSection
          titleKey="homeSections.brandSomebymi.title"
          viewAllKey="homeSections.brandSomebymi.viewAll"
          filters={{ brandIds: [3] }}
          viewAllPath={somebymiPath}
          lang={lang}
          brand={BRAND}
        />
      </section>
      <ResponsiveBanner
        id="banner_1"
        href={`/${lang}/catalog`}
        mobileSrc="/banners/skin-concerns-mobile.jpg"
        desktopSrc="/banners/skin-concerns-desktop.jpg"
        alt={
          lang === 'ar'
            ? 'بشرتكِ فيها مشكلة؟ عندنا الحل - حب الشباب، الجفاف، التصبغات، المسامات - اكتشفي حل مشكلتكِ'
            : 'Have a skin concern? We have the solution - Acne, Dryness, Pigmentation, Pores'
        }
      />
      <section className="mx-2 lg:mx-10">
        <HomeProductSection
          titleKey="homeSections.category18.title"
          viewAllKey="homeSections.category18.viewAll"
          filters={{ categoryIds: [18] }}
          viewAllPath={category18Path}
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
          lang === 'ar'
            ? 'روتينك الكامل في ٣ خطوات - غسول، سيروم، واقي شمس مختارين بعناية - شوفي الروتينات'
            : 'Your complete routine in 3 steps - Cleanser, serum, sunscreen carefully selected - View routines'
        }
      />
      <section className="mx-2 lg:mx-10">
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
