import Image from "next/image";
import Link from "next/link";
import { getHomeCategoriesServer } from "@/lib/api/server/home";
import SectionHeader from "./SectionHeader";
import { env } from "@/config/env";
import { getLocalizedPath } from '@/lib/localized-path';
import { getFixedT } from '@/lib/i18n-helpers';

export default async function CategoriesSection({ lang }: { lang: 'ar' | 'en' }) {
  const t = getFixedT(lang, 'common');
  const categories = await getHomeCategoriesServer();

  const getImageUrl = (imageUrl: string | null | undefined) => {
    if (!imageUrl) return '';
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }
    const baseUrl = env.NEXT_PUBLIC_API_BASE_URL || '';
    return `${baseUrl}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  };

  if (categories.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto px-4 py-4">
      <SectionHeader title={t('categoriesSection.shopByCategory')} titleSize="base" viewAllHref={getLocalizedPath('/catalog', lang)} viewAllText={t('categoriesSection.viewAll')} />
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {categories.map((category) => {
          const categoryName = lang === "ar" ? category.nameAr : category.nameEn;
          const imageUrl = getImageUrl(category.image);
          const categoryHref = category.slug
            ? `/category/${category.slug}`
            : `/catalog?categoryIds=${category.id}`;

          return (
            <Link
              key={category.id}
              href={getLocalizedPath(categoryHref, lang)}
              className="relative rounded-2xl overflow-hidden border border-neutral-200 h-28 lg:h-44"
            >
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={categoryName}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 33vw, 16vw"
                />
              ) : (
                <div className="w-full h-44 bg-neutral-200 flex items-center justify-center">
                  <span className="text-neutral-400">
                    {t('categoriesSection.noImage')}
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              <div className="absolute bottom-3 inset-x-3 text-white font-semibold text-sm lg:text-lg">
                {categoryName}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
