import ProductCard from "./ProductCard";

interface BrandColors {
  primary: string;
  dark: string;
  light: string;
}

interface ProductGridItem {
  id: number;
  nameAr: string;
  nameEn: string;
  image: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  discountPercentage?: number;
  finalPrice?: number;
  brand?: {
    id?: number;
    slug?: string | null;
    nameAr?: string;
    nameEn?: string;
    name_ar?: string;
    name_en?: string;
  };
  slugAr?: string;
  slugEn?: string;
  rating?: number;
  averageRating?: number;
  isRecommended?: boolean;
  isInWishlist?: boolean;
  inStock?: boolean;
}

interface ProductGridProps {
  products: ProductGridItem[];
  brand: BrandColors;
  columnsClassName?: string;
  eagerCount?: number;
}

export default function ProductGrid({
  products,
  brand,
  columnsClassName = "grid-cols-2 md:grid-cols-3 gap-3",
  eagerCount = 0,
}: ProductGridProps) {
  return (
    <div className={`grid ${columnsClassName}`}>
      {products.map((p, index) => {
        // Extract product brand name before spreading so it isn't
        // overridden by the site `brand` (colors) prop passed below.
        const brandNameAr = p.brand?.nameAr ?? p.brand?.name_ar;
        const brandNameEn = p.brand?.nameEn ?? p.brand?.name_en;
        const brandId = p.brand?.id;
        const brandSlug = p.brand?.slug;

        return (
          <ProductCard
            key={p.id}
            {...p}
            brandId={brandId}
            brandSlug={brandSlug}
            brandNameAr={brandNameAr}
            brandNameEn={brandNameEn}
            priority={index < eagerCount}
            brand={brand}
          />
        );
      })}
    </div>
  );
}
