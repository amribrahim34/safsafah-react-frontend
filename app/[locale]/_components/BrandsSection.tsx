import Image from "next/image";
import Link from "next/link";
import { getBrandsServer } from "@/lib/api/server/brands";
import SectionHeader from "./SectionHeader";
import { env } from "@/config/env";
import { getLocalizedPath } from '@/lib/localized-path';
import { getFixedT } from '@/lib/i18n-helpers';
import { localizedName } from '@/lib/localized-name';

export default async function BrandsSection({ lang }: { lang: 'ar' | 'en' }) {
  const t = getFixedT(lang, 'common');
  const brands = await getBrandsServer();

  const getImageUrl = (imageUrl: string | null | undefined) => {
    if (!imageUrl) return '';
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }
    const baseUrl = env.NEXT_PUBLIC_API_BASE_URL || '';
    return `${baseUrl}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  };

  if (brands.length === 0) {
    return null;
  }

  return (
    <section className=" mx-auto px-4 py-6">
      <SectionHeader title={t('brandsSection.shopByBrand')} viewAllHref={getLocalizedPath('/brands', lang)} viewAllText={t('brandsSection.viewAll')} titleSize="base" />
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        {brands.map((brand) => {
          const brandName = localizedName(brand, lang);
          const logoUrl = getImageUrl(brand.logo);
          const brandHref = brand.slug
            ? `/brand/${brand.slug}`
            : `/catalog?brandIds=${brand.id}`;

          return (
            <Link
              key={brand.id}
              href={getLocalizedPath(brandHref, lang)}
              className="bg-white rounded-lg border border-neutral-200 p-4 hover:shadow-md transition-shadow flex items-center justify-center"
            >
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt={brandName}
                  width={120}
                  height={64}
                  sizes="120px"
                  className="object-contain max-h-16 max-w-full"
                />
              ) : (
                <span className="text-sm font-semibold text-neutral-700">
                  {brandName}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
