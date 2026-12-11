import { logger } from '@/lib/logger';
import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import ProductCard from '@/components/products/ProductCard';
import { productsService } from '@/lib/api/services/products.service';
import { BRAND } from '@/content/brand';
import type { Product } from '@/types/models/product';
import { pick } from '../pick';
import type { Bilingual, LandingLang } from '../types';
import { getFixedT } from '@/lib/i18n-helpers';

interface LandingSimilarProductsProps {
  lang: LandingLang;
  currentProductId: number;
  /** Backend category used to pick related products. Without one, the newest catalog products are shown. */
  categoryId?: number;
  badge: Bilingual;
  title: Bilingual;
  subtitle: Bilingual;
}

const SHOWN = 4;

async function loadSimilarProducts(
  categoryId: number | undefined,
  currentProductId: number,
): Promise<Product[]> {
  const notCurrent = (p: Product) => p.id !== currentProductId;

  if (categoryId !== undefined) {
    const byCategory = await productsService.getProducts({ categoryIds: [categoryId], limit: 6 });
    const products = (byCategory.products || []).filter(notCurrent).slice(0, SHOWN);
    if (products.length >= 2) return products;
  }

  // No category, or too few products in it: use the general catalog.
  const fallback = await productsService.getProducts({ limit: 8 });
  return (fallback.products || []).filter(notCurrent).slice(0, SHOWN);
}

/** "Complete your routine" grid of related products with a link to the catalog. */
export async function LandingSimilarProducts({
  lang,
  currentProductId,
  categoryId,
  badge,
  title,
  subtitle,
}: LandingSimilarProductsProps) {
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'landingShared');

  let products: Product[];
  try {
    products = await loadSimilarProducts(categoryId, currentProductId);
  } catch (error) {
    logger.error(`Failed to load similar products for product ${currentProductId}:`, error);
    return null;
  }
  if (products.length === 0) return null;

  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <section className="py-14 bg-stone-50/70 border-t border-neutral-200/60" id="similar-products">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-100/80 text-teal-800 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              {pick(lang, badge)}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
              {pick(lang, title)}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-neutral-600">{pick(lang, subtitle)}</p>
          </div>

          <Link
            href={`/${lang}/catalog`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-teal-900 transition-colors flex-shrink-0"
          >
            {t('landingSimilarProducts.browseFullCatalog')}
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              slugAr={product.slugAr}
              slugEn={product.slugEn}
              nameAr={product.nameAr}
              nameEn={product.nameEn}
              brandId={product.brand?.id}
              brandNameAr={product.brand?.nameAr}
              brandNameEn={product.brand?.nameEn}
              price={product.price}
              originalPrice={product.originalPrice}
              discount={product.discount}
              discountPercentage={product.discountPercentage}
              finalPrice={product.finalPrice}
              rating={product.averageRating}
              image={product.image}
              inStock={product.inStock}
              brand={BRAND}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default LandingSimilarProducts;
