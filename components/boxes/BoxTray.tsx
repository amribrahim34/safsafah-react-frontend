import Image from 'next/image';
import type { GiftBox } from '@/types/api/box.types';
import { getFixedT } from '@/lib/i18n-helpers';

/** Logos cropped to their lettering; the uploaded files carry wide margins that leave them unreadable here. */
const CROPPED_LOGOS = new Set(['axis-y', 'beauty-of-joseon', 'cerave', 'cosrx', 'skin1004']);

function boxLogo(brand: GiftBox['brand']): string | null {
  if (!brand) return null;
  const slug = brand.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return CROPPED_LOGOS.has(slug) ? `/brands/box/${slug}.png` : brand.logo ?? null;
}

const COLUMNS = ['grid-cols-1', 'grid-cols-1', 'grid-cols-2', 'grid-cols-3', 'grid-cols-2', 'grid-cols-3', 'grid-cols-3'];

/**
 * The open box seen from above: a ribbon with the brand's logo across the top edge and one mint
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
  const logo = boxLogo(box.brand);

  return (
    <div role="img" aria-label={label} className="w-full overflow-hidden rounded-2xl border-[6px] border-brand-dark bg-brand-dark">
      <div className="flex h-14 items-center justify-center bg-brand px-4 text-sm font-bold text-white" dir="auto">
        {logo ? (
          // Logos come in any colour, so they sit on a white label stuck to the ribbon.
          <span className="relative block h-10 w-36 max-w-full overflow-hidden rounded-md bg-white">
            <span className="absolute inset-x-3 inset-y-1.5">
              <Image src={logo} alt="" fill sizes="144px" className="object-contain" />
            </span>
          </span>
        ) : (
          (box.brand?.nameEn ?? name(box))
        )}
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
