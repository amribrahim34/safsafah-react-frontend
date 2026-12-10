import ImageGallery from "./ImageGallery";
import ProductVideo from "./ProductVideo";
import AddToCartControls from "./AddToCartControls";
import AuthGatedReview from "./AuthGatedReview";
import TrustSignals from "@/components/trust/TrustSignals";
import ProductMeta from "./ProductMeta";
import { getProductMedia } from "@/lib/product-media";
import type { Product } from '@/types/models/product';
import type { BrandColors, LocalReview } from '../types';

interface ProductHeroProps {
  product: Product;
  brand: BrandColors;
  lang: string;
  reviews: LocalReview[];
}

export default function ProductHero({ product, brand, lang, reviews }: ProductHeroProps) {
  const title = (lang === "ar" ? product.nameAr : product.nameEn) ?? "";
  const media = getProductMedia(product).map((item) => ({
    type: item.type,
    src: item.url,
    poster: item.thumbnail?.trim() || undefined,
    alt: item.alt?.trim() || title,
  }));

  return (
    <section className="max-w-7xl mx-auto px-4 py-6 grid md:grid-cols-2 gap-6">
      <div className="space-y-4">
        <ImageGallery
          key={product.id}
          media={media}
          brand={brand}
          lang={lang}
          productId={product.id}
        />
        <ProductVideo videoUrl={product.video_url} title={title} lang={lang} />
      </div>

      <div>
        <ProductMeta product={product} brand={brand} lang={lang} reviews={reviews} />

        <AddToCartControls product={product} brand={brand} lang={lang} />

        <TrustSignals lang={lang} variant="list" className="mt-4" />

        <AuthGatedReview product={product} brand={brand} lang={lang} reviews={reviews} />
      </div>
    </section>
  );
}
