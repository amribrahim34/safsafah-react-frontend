import Image from 'next/image';
import type { GiftBox } from '@/types/api/box.types';
import { getFixedT } from '@/lib/i18n-helpers';

const COLUMNS = ['grid-cols-1', 'grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-2', 'grid-cols-3', 'grid-cols-3'];

/**
 * The open box seen from above: a ribbon with the brand name across the top edge and one mint
 * compartment per product. Product photos have white backgrounds, so they are multiplied into the
 * mint. A box with its own photo shows that instead.
 */
export default function BoxTray({ box, lang, priority = false }: { box: GiftBox; lang: 'ar' | 'en'; priority?: boolean }) {
  const t = getFixedT(lang, 'boxes');
  const name = (p: { nameAr: string; nameEn: string }) => (lang === 'ar' ? p.nameAr : p.nameEn);
  const label = t('box.trayLabel', { products: box.items.map((i) => name(i.product)).join(lang === 'ar' ? '، ' : ', ') });

  if (box.image) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-brand-mint">
        <Image src={box.image} alt={label} fill priority={priority} sizes="(max-width: 1024px) 100vw, 560px" className="object-cover" />
      </div>
    );
  }

  const count = box.items.length;

  return (
    <div role="img" aria-label={label} className="w-full overflow-hidden rounded-2xl border-[6px] border-brand-dark bg-brand-dark">
      <div className="bg-brand px-4 py-2 text-center text-sm font-bold text-white" dir="auto">
        {box.brand?.nameEn ?? name(box)}
      </div>
      {/* The gaps over the darker ground are the tray's dividers. */}
      <div className={`grid gap-[6px] bg-brand-dark pt-[6px] ${COLUMNS[count] ?? 'grid-cols-4'}`}>
        {box.items.map(({ product, quantity }) => (
          <div key={product.id} className={`relative isolate bg-brand-mint ${count === 1 ? 'aspect-[4/3]' : 'aspect-square'}`}>
            {product.image && (
              <Image
                src={product.image}
                alt=""
                fill
                priority={priority}
                sizes={count === 1 ? '(max-width: 1024px) 100vw, 560px' : '(max-width: 1024px) 33vw, 190px'}
                className="object-contain mix-blend-multiply"
              />
            )}
            {quantity > 1 && (
              <span dir="ltr" className="absolute bottom-1 end-1 rounded-md bg-white px-1.5 text-xs font-bold text-brand-ink">
                ×{quantity}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
