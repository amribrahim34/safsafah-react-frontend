import type { Product } from '@/types/models/product';
import { BRAND } from '@/content/brand';
import ProductCard from '@/components/products/ProductCard';

interface Props {
  products: Product[];
  locale: string;
  t: (key: string) => string;
}

export default function BlogRecommendedProducts({ products, locale, t }: Props) {
  if (products.length === 0) return null;

  const visibleProducts = products.slice(0, 4);
  const gridColsClass =
    visibleProducts.length === 1
      ? 'grid-cols-1 max-w-xs mx-auto'
      : visibleProducts.length === 2
        ? 'grid-cols-2'
        : visibleProducts.length === 3
          ? 'grid-cols-2 lg:grid-cols-3'
          : 'grid-cols-2 lg:grid-cols-4';

  return (
    <aside
      className="my-10 rounded-3xl bg-[#FAF7F2] border border-neutral-100 px-3.5 py-6 sm:px-8 sm:py-8"
      aria-label={t('recommendedProducts')}
    >
      {/* Heading */}
      <div className="mb-6 text-center">
        <span
          className="inline-block text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full text-white mb-3"
          style={{ backgroundColor: BRAND.primary }}
        >
          {locale === 'ar' ? 'مختارة لكِ' : 'Curated for you'}
        </span>
        <h2 className="text-xl sm:text-2xl font-bold text-neutral-800">
          {t('recommendedProducts')}
        </h2>
      </div>

      {/* Product grid */}
      <div className={`grid ${gridColsClass} gap-3 sm:gap-4`}>
        {visibleProducts.map((product, index) => {
          const rating =
            product.averageRating ?? (product as Product & { rating?: number }).rating;
          // Hide an odd 3rd card on <lg 2-column grids so mobile never renders an orphan card
          const hideOrphanOnMobile =
            visibleProducts.length === 3 && index === 2 ? 'hidden lg:flex' : '';

          return (
            <ProductCard
              key={product.id}
              id={product.id}
              slugAr={product.slugAr}
              slugEn={product.slugEn}
              nameAr={product.nameAr}
              nameEn={product.nameEn}
              brandId={product.brand?.id}
              brandSlug={product.brand?.slug}
              brandNameAr={product.brand?.nameAr}
              brandNameEn={product.brand?.nameEn}
              price={product.price}
              originalPrice={product.originalPrice}
              discount={product.discount}
              discountPercentage={product.discountPercentage}
              finalPrice={product.finalPrice}
              rating={rating}
              image={product.image}
              isInWishlist={product.isInWishlist}
              brand={BRAND}
              className={hideOrphanOnMobile}
            />
          );
        })}
      </div>
    </aside>
  );
}
