'use client';

import React, { useEffect, useState } from 'react';
import ProductGrid from '@/components/products/ProductGrid';
import type { ProductCardSource } from '@/components/products/toProductCardProps';
import { productsService } from '@/lib/api/services/products.service';
import type { BrandConfig, WishlistGridTranslations } from './_types';

interface WishlistGridProps {
  brand: BrandConfig;
  t: WishlistGridTranslations;
}

export default function WishlistGrid({ brand, t }: WishlistGridProps) {
  const [items, setItems] = useState<ProductCardSource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await productsService.getWishlist();
        // Everything listed here is in the wishlist, so the card shows it that way.
        setItems((data as unknown as ProductCardSource[]).map((p) => ({ ...p, isInWishlist: true })));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load wishlist');
      } finally {
        setIsLoading(false);
      }
    };

    fetchWishlist();
  }, []);

  return (
    <section className="rounded-3xl border border-neutral-200 p-4 bg-white">
      <div className="text-lg font-extrabold mb-3">{t.title}</div>

      {isLoading && (
        <div className="flex justify-center py-8">
          <div
            className="animate-spin rounded-full h-8 w-8 border-b-2"
            style={{ borderColor: brand.primary }}
          />
        </div>
      )}

      {!isLoading && error && (
        <p className="text-sm text-red-500 text-center py-4">{error}</p>
      )}

      {!isLoading && !error && items.length === 0 && (
        <p className="text-sm text-neutral-500 text-center py-4">{t.empty}</p>
      )}

      {!isLoading && !error && items.length > 0 && <ProductGrid products={items} brand={brand} />}
    </section>
  );
}
