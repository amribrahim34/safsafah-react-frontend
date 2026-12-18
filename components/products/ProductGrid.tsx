import ProductCard from "./ProductCard";
import { toProductCardProps, type ProductCardSource } from "./toProductCardProps";

interface BrandColors {
  primary: string;
  dark: string;
  light: string;
}

interface ProductGridProps {
  products: ProductCardSource[];
  brand: BrandColors;
  columnsClassName?: string;
  eagerCount?: number;
}

export default function ProductGrid({
  products,
  brand,
  columnsClassName = "grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3",
  eagerCount = 0,
}: ProductGridProps) {
  return (
    <div className={`grid ${columnsClassName}`}>
      {products.map((p, index) => (
        <ProductCard
          key={p.id}
          {...toProductCardProps(p)}
          priority={index < eagerCount}
          brand={brand}
        />
      ))}
    </div>
  );
}
