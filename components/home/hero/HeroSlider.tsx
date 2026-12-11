'use client';

import Link from "next/link";
import Image from "next/image";
import { useLocale, getLocalizedPath } from "@/lib/locale-navigation";
import { getFixedT } from '@/lib/i18n-helpers';

export default function HeroSlider() {
  const lang = useLocale();
  const t = getFixedT(lang, 'common');
  const altText = t('heroSlider.yourSkinDeservesTheBest');

  return (
    <section className="relative w-full overflow-hidden">
      <Link
        href={getLocalizedPath('/catalog', lang)}
        aria-label={altText}
        className="block w-full"
      >
        <Image
          src="/hero/hero-mobile.jpg"
          alt={altText}
          width={571}
          height={1024}
          sizes="100vw"
          priority
          fetchPriority="high"
          className="block md:hidden w-full h-auto"
        />
        <Image
          src="/hero/hero-desktop.jpg"
          alt={altText}
          width={1024}
          height={571}
          sizes="100vw"
          priority
          fetchPriority="high"
          className="hidden md:block w-full h-auto"
        />
      </Link>
    </section>
  );
}
