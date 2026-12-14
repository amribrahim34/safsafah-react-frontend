import type { AnalyticsProduct } from '@/lib/analytics';
import type { LandingProductMeta } from './types';

type LandingTrackable = Pick<LandingProductMeta, 'id' | 'nameAr' | 'nameEn' | 'price' | 'brand' | 'catalog'>;

/**
 * A landing page's product as analytics reports it: the backend's SKU, brand and name. A SKU
 * written in the page's own content is never used, because the product feed does not know it.
 */
export function landingAnalyticsProduct(product: LandingTrackable): AnalyticsProduct {
  const { id, nameAr, nameEn, price, brand, catalog } = product;
  return {
    id,
    nameAr,
    nameEn: catalog?.nameEn ?? nameEn,
    sku: catalog?.sku,
    brand: catalog?.brand ?? brand,
    price,
  };
}
