import ImageGallery from "./ImageGallery";
import ProductVideo from "./ProductVideo";
import AddToCartControls from "./AddToCartControls";
import AuthGatedReview from "./AuthGatedReview";
import TrustSignals from "@/components/trust/TrustSignals";
import ProductMeta from "./ProductMeta";
import ProductDetails from "./ProductDetails";
import ProductDelivery from "./ProductDelivery";
import type { SiteSettings } from "@/lib/api/services/settings.service";
import { getProductMedia } from "@/lib/product-media";
import type { Product } from '@/types/models/product';
import type { BrandColors, LocalReview } from '../types';

interface ProductHeroProps {
  product: Product;
  brand: BrandColors;
  lang: string;
  reviews: LocalReview[];
  settings: SiteSettings;
}

export default function ProductHero({ product, brand, lang, reviews, settings }: ProductHeroProps) {
  const title = (lang === "ar" ? product.nameAr : product.nameEn) ?? "";
  const media = getProductMedia(product).map((item) => ({
    type: item.type,
    src: item.url,
    poster: item.thumbnail?.trim() || undefined,
    alt: item.alt?.trim() || title,
  }));

  return (
    // Phones read top to bottom: photo, price, buttons, details, video. Desktop keeps two columns.
    <section className="max-w-7xl mx-auto px-4 py-3 md:py-6 grid md:grid-cols-2 md:grid-rows-[auto_1fr] gap-x-6 gap-y-3 md:gap-y-4">
      <div className="min-w-0 md:col-start-1">
        <ImageGallery
          key={product.id}
          media={media}
          brand={brand}
          lang={lang}
          productId={product.id}
        />
      </div>

      <div className="min-w-0 md:col-start-2 md:row-start-1 md:row-span-2">
        <ProductMeta product={product} brand={brand} lang={lang} reviews={reviews} />

        <AddToCartControls product={product} brand={brand} lang={lang} />

        <ProductDelivery product={product} settings={settings} lang={lang === "en" ? "en" : "ar"} />

        <ProductDetails product={product} lang={lang} />

        <TrustSignals lang={lang} variant="list" className="mt-4" />

        <AuthGatedReview product={product} brand={brand} lang={lang} reviews={reviews} />
      </div>

      <div className="min-w-0 md:col-start-1">
        <ProductVideo videoUrl={product.video_url} title={title} lang={lang} />
      </div>
    </section>
  );
}
