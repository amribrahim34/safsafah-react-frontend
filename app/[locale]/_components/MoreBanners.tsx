'use client';

import Image from "next/image";
import Link from "next/link";
import { useLocale, getLocalizedPath } from "@/lib/locale-navigation";

export default function MoreBanners() {
  const lang = useLocale();
  const isAr = lang !== 'en';
  const altText = isAr
    ? 'اعرفي المنتجات المناسبة لبشرتك في دقيقة - جاوبي 5 أسئلة وهنرشحلك روتين مناسب ليكي - ابدئي الاختبار'
    : 'Find the right products for your skin in a minute - Answer 5 questions for a personalized routine - Start the quiz';

  return (
    <section className="max-w-7xl mx-auto px-4 py-8">
      <Link
        href={getLocalizedPath("/quize", lang)}
        aria-label={altText}
        className="block w-full overflow-hidden rounded-2xl"
      >
        <Image
          src="/banners/quiz-banner-mobile.jpg"
          alt={altText}
          width={571}
          height={1024}
          sizes="100vw"
          className="block md:hidden w-full h-auto"
        />
        <Image
          src="/banners/quiz-banner-desktop.jpg"
          alt={altText}
          width={1024}
          height={571}
          sizes="(max-width: 1280px) 100vw, 1280px"
          className="hidden md:block w-full h-auto"
        />
      </Link>
    </section>
  );
}
