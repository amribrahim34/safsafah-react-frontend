'use client';

import Image from "next/image";
import Link from "next/link";
import { useLocale, getLocalizedPath } from "@/lib/locale-navigation";
import { getFixedT } from '@/lib/i18n-helpers';

export default function MoreBanners() {
  const lang = useLocale();
  const t = getFixedT(lang, 'common');
  const altText = t('moreBanners.findTheRightProductsFor');

  return (
    <section className="w-full py-4">
      <Link
        href={getLocalizedPath("/quize", lang)}
        aria-label={altText}
        className="block w-full overflow-hidden"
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
          sizes="100vw"
          className="hidden md:block w-full h-auto"
        />
      </Link>
    </section>
  );
}
