import type { Product, ProductType } from '@/types/models/product';

/**
 * The few fields a product listing card and its filters actually read. Passing full products
 * from a server component into a client component serializes every field (long Arabic and
 * English descriptions, media, reviews...) into the page's RSC payload, which pushed
 * ingredient pages past the 2 MB Googlebot fetch limit.
 */
export interface ListingTaxon {
  id: number;
  nameAr: string;
  nameEn: string;
}

export interface ListingProduct {
  id: number;
  slugAr?: string;
  slugEn?: string;
  nameAr: string;
  nameEn: string;
  brand?: { id?: number; slug?: string | null; nameAr?: string; nameEn?: string };
  price: number;
  originalPrice?: number;
  discount?: number;
  discountPercentage?: number;
  finalPrice?: number;
  image: string;
  averageRating?: number;
  rating?: number;
  isRecommended?: boolean;
  isInWishlist?: boolean;
  inStock?: boolean;
  stock?: number;
  category?: ListingTaxon;
  categories?: ListingTaxon[];
  productType?: ProductType;
  /** Skin values only. */
  skinTypes?: ListingTaxon[];
  /** Hair products' types, kept so a hair landing page can still filter by type. */
  hairTypes?: ListingTaxon[];
}

function taxon(item: { id: number; nameAr: string; nameEn: string } | null | undefined): ListingTaxon | undefined {
  return item && typeof item.id === 'number'
    ? { id: item.id, nameAr: item.nameAr, nameEn: item.nameEn }
    : undefined;
}

function taxa(items: ({ id: number; nameAr: string; nameEn: string } | null | undefined)[] | undefined) {
  if (!Array.isArray(items)) return undefined;
  return items.map(taxon).filter((x): x is ListingTaxon => x !== undefined);
}

/** Copies the allow-listed fields and leaves out anything undefined, so nothing extra is serialized. */
export function slimProductForListing(product: Product): ListingProduct {
  const source = product as Product & { rating?: number; isRecommended?: boolean };
  const slim: ListingProduct = {
    id: source.id,
    nameAr: source.nameAr,
    nameEn: source.nameEn,
    price: source.price,
    image: source.image,
  };

  const optional: Partial<ListingProduct> = {
    slugAr: source.slugAr,
    slugEn: source.slugEn,
    originalPrice: source.originalPrice,
    discount: source.discount,
    discountPercentage: source.discountPercentage,
    finalPrice: source.finalPrice,
    averageRating: source.averageRating,
    rating: source.rating,
    isRecommended: source.isRecommended,
    isInWishlist: source.isInWishlist,
    inStock: source.inStock,
    stock: source.stock,
    brand: source.brand
      ? {
          id: source.brand.id,
          slug: source.brand.slug,
          nameAr: source.brand.nameAr,
          nameEn: source.brand.nameEn,
        }
      : undefined,
    category: taxon(source.category),
    categories: taxa(source.categories),
    productType: source.productType,
    skinTypes: taxa(source.skinTypes),
    hairTypes: taxa(source.hairTypes),
  };

  for (const [key, value] of Object.entries(optional)) {
    if (value !== undefined) (slim as unknown as Record<string, unknown>)[key] = value;
  }
  return slim;
}
