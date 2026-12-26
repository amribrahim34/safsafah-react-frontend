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

/**
 * White-background shots for products whose main photo is a grey studio scene, which would show as a
 * band across the card. The product page keeps its own photo.
 */
const WHITE_PHOTOS = new Set([757, 758, 759, 761, 764, 815]);

// The photos' own backdrops differ (white, studio grey), so their edges are faded into the card.
const FADE = 'linear-gradient(to right, transparent, #000 16%, #000 84%, transparent), linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent)';
const SOFT_EDGES = { maskImage: FADE, maskComposite: 'intersect', WebkitMaskImage: FADE, WebkitMaskComposite: 'source-in' } as const;

/**
 * A box as a clean white card: the brand's logo over the products standing side by side.
 * A box with its own photo shows that instead.
 */
export default function BoxTray({ box, lang, priority = false, large = false }: { box: GiftBox; lang: 'ar' | 'en'; priority?: boolean; large?: boolean }) {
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
    <div role="img" aria-label={label} className={`flex w-full flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white p-4 ${large ? 'aspect-[4/3] lg:aspect-square lg:p-8' : 'aspect-[4/3]'}`}>
      <div className={`relative mx-auto shrink-0 ${large ? 'h-10 w-40 lg:h-16 lg:w-56' : 'h-9 w-32'}`}>
        {logo ? (
          <Image src={logo} alt="" fill sizes="224px" className="object-contain" />
        ) : (
          <span className="flex h-full items-center justify-center font-extrabold text-brand-ink" dir="auto">{box.brand?.nameEn ?? name(box)}</span>
        )}
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center">
        {box.items.map(({ product, quantity }) => (
          <div key={product.id} className="relative h-full min-w-0 flex-1">
            {product.image && (
              <Image
                src={WHITE_PHOTOS.has(product.id) ? `/box-photos/${product.id}.jpg` : product.image}
                alt=""
                fill
                priority={priority}
                sizes={count === 1 ? '(max-width: 1024px) 100vw, 560px' : '(max-width: 1024px) 40vw, 240px'}
                // Photos carry wide margins, so neighbours may overlap them to stand larger.
                className={`object-contain mix-blend-multiply ${count > 1 ? 'scale-[1.2]' : ''}`}
                style={SOFT_EDGES}
              />
            )}
            {quantity > 1 && (
              <span dir="ltr" className="absolute bottom-1 end-1 rounded-md bg-brand-mint px-1.5 text-xs font-bold text-brand-ink">
                ×{quantity}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
