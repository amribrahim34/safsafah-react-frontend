import type { Metadata } from "next";
import { BRAND } from "@/content/brand";
import { buildAlternates } from "@/lib/seo";
// import { COPY } from "@/content/copy";

import ClientWrapper from "@/components/ClientWrapper";
import MoreBanners from "./_components/MoreBanners";
import ResponsiveBanner from "./_components/ResponsiveBanner";
import NewArrivals from "./_components/NewArrivals";
import BestSellers from "./_components/BestSellers";
import CategoriesSection from "./_components/CategoriesSection";
import BrandsSection from "./_components/BrandsSection";
import HomeProductSection from "./_components/HomeProductSection";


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
      ? 'صفصافه | مستحضرات تجميل ومنتجات عناية بالبشرة أصلية في مصر'
      : 'Safsafah | Premium Cosmetics & Skincare',
    description: isAr
      ? 'اكتشفي صفصافه – وجهتك المثالية لأفضل مستحضرات التجميل والعناية بالبشرة. تسوّقي من أشهر الماركات، وروتينات العناية المختارة بعناية، وأحدث منتجات الجمال. استمتعي بتوصيل سريع وعروض حصرية يومية.'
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
  
  return (
    <ClientWrapper lang={lang} className="">
      <section className="mx-2 lg:mx-10">
        <h1 className="sr-only">
          {lang === 'ar' 
            ? 'صفصافه - أفضل منتجات العناية بالبشرة والتجميل' 
            : 'Safsafah - Premium Skincare & Cosmetics'}
        </h1>
        {/* Server-rendered content */}
        <HomeProductSection
          titleKey="homeSections.onSale.title"
          viewAllKey="homeSections.onSale.viewAll"
          filters={{ sale: true }}
          viewAllPath="/catalog?sale=true"
          brand={BRAND}
        />
      </section>
      <MoreBanners />
      <section className="mx-2 lg:mx-10">
        <NewArrivals brand={BRAND} />
        <section id="categories">
          <CategoriesSection />
        </section>
        <HomeProductSection
          titleKey="homeSections.brandSomebymi.title"
          viewAllKey="homeSections.brandSomebymi.viewAll"
          filters={{ brandIds: [3] }}
          viewAllPath="/catalog?brandIds=3"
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
          viewAllPath="/catalog?categoryIds=18"
          brand={BRAND}
        />
        <section id="brands">
          <BrandsSection />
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
          viewAllPath="/catalog?categoryIds=22"
          brand={BRAND}
        />
        <section id="bestsellers">
          <BestSellers brand={BRAND} />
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
