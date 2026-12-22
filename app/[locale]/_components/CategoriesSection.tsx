import { getHomeCategoriesServer } from "@/lib/api/server/home";
import SectionHeader from "./SectionHeader";
import CategoriesCarousel from "./CategoriesCarousel";
import { env } from "@/config/env";
import { getLocalizedPath } from '@/lib/localized-path';
import { getFixedT } from '@/lib/i18n-helpers';
import { localizedName } from '@/lib/localized-name';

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
      <CategoriesCarousel
        lang={lang}
        label={t('categoriesSection.shopByCategory')}
        noImageText={t('categoriesSection.noImage')}
        items={categories.map((category) => {
          const categoryHref = category.slug
            ? `/category/${category.slug}`
            : `/catalog?categoryIds=${category.id}`;
          return {
            id: category.id,
            name: localizedName(category, lang),
            href: getLocalizedPath(categoryHref, lang),
            imageUrl: getImageUrl(category.image),
          };
        })}
      />
    </section>
  );
}
