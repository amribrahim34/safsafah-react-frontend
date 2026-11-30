import type { Product, ProductMedia } from '@/types/models/product';

/**
 * Normalizes a product's media fields into an ordered list of display items.
 * Prefers `product.media`, falls back to `product.images`, then `[product.image]`,
 * and returns `[]` when no valid media is available.
 */
export function getProductMedia(
  product?: Pick<Product, 'media' | 'images' | 'image'> | null
): ProductMedia[] {
  if (!product) return [];

  if (Array.isArray(product.media) && product.media.length > 0) {
    const normalized = product.media
      .filter(
        (item): item is ProductMedia =>
          Boolean(item && typeof item.url === 'string' && item.url.trim().length > 0)
      )
      .map((item) => ({
        type: item.type === 'video' ? ('video' as const) : ('image' as const),
        url: item.url.trim(),
        thumbnail: item.thumbnail?.trim() || null,
        alt: item.alt?.trim() || null,
      }));

    if (normalized.length > 0) return normalized;
  }

  if (Array.isArray(product.images) && product.images.length > 0) {
    const mapped = product.images
      .filter((url): url is string => typeof url === 'string' && url.trim().length > 0)
      .map((url) => ({
        type: 'image' as const,
        url: url.trim(),
        thumbnail: null,
        alt: null,
      }));

    if (mapped.length > 0) return mapped;
  }

  if (typeof product.image === 'string' && product.image.trim().length > 0) {
    return [
      {
        type: 'image',
        url: product.image.trim(),
        thumbnail: null,
        alt: null,
      },
    ];
  }

  return [];
}
