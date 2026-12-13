/**
 * The one place that turns a product from the API into <ProductCard /> props, so a field the
 * card starts to use is wired up once for every list on the site.
 * (No "use client": server components map products too.)
 */

export interface ProductCardSource {
  id: number;
  nameAr: string;
  nameEn: string;
  slugAr?: string;
  slugEn?: string;
  image: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  discountPercentage?: number;
  finalPrice?: number;
  rating?: number;
  averageRating?: number;
  isRecommended?: boolean;
  isInWishlist?: boolean;
  inStock?: boolean;
  stock?: number;
  brand?: {
    id?: number;
    slug?: string | null;
    nameAr?: string;
    nameEn?: string;
    name_ar?: string;
    name_en?: string;
  } | null;
}

export function toProductCardProps(product: ProductCardSource) {
  return {
    id: product.id,
    slugAr: product.slugAr,
    slugEn: product.slugEn,
    nameAr: product.nameAr,
    nameEn: product.nameEn,
    brandId: product.brand?.id,
    brandSlug: product.brand?.slug,
    brandNameAr: product.brand?.nameAr ?? product.brand?.name_ar,
    brandNameEn: product.brand?.nameEn ?? product.brand?.name_en,
    price: product.price,
    originalPrice: product.originalPrice,
    discount: product.discount,
    discountPercentage: product.discountPercentage,
    finalPrice: product.finalPrice,
    rating: product.rating ?? product.averageRating ?? 0,
    image: product.image,
    isRecommended: product.isRecommended,
    isInWishlist: product.isInWishlist,
    inStock: product.inStock,
    stock: product.stock,
  };
}
