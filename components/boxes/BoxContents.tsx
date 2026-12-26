import { getFixedT } from '@/lib/i18n-helpers';
import { formatEgp } from '@/lib/format-price';
import { intlLocaleFor } from '@/lib/locale-codes';
import type { BoxCard } from '@/types/api/box.types';

interface Props {
  lang: 'ar' | 'en';
  name: string;
  products: { key: string | number; name: string; quantity: number; image?: string | null }[];
  /** The whole box, wrapping included: the shopper is never shown the fee on its own. null: unknown. */
  price: number | null;
  card: BoxCard;
  children?: React.ReactNode;
}

/** A box as one group: its products, its price and the card. Cart, confirmation and history use it. */
export default function BoxContents({ lang, name, products, price, card, children }: Props) {
  const t = getFixedT(lang, 'boxes');
  // A calendar day, so it is formatted in UTC to stay that day everywhere.
  const date = card.neededBy
    ? new Intl.DateTimeFormat(intlLocaleFor(lang === 'ar'), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(card.neededBy))
    : '';

  return (
    <article className="rounded-2xl border border-brand/30 p-4 text-start text-brand-ink">
      <p className="text-sm font-semibold text-brand">{t('cart.gift')}</p>
      <h3 className="font-extrabold">{name}</h3>

      <ul className="mt-2 space-y-1">
        {products.map((product) => (
          <li key={product.key} className="flex items-center gap-2 text-sm">
            {product.image && (
              // Small and many: the optimizer is not worth a request each.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.image} alt="" loading="lazy" className="h-10 w-10 shrink-0 object-contain" />
            )}
            <span className="flex-1">{product.name}</span>
            {product.quantity > 1 && <span dir="ltr">×{product.quantity}</span>}
          </li>
        ))}
      </ul>

      {price !== null && (
        <p className="mt-2 flex justify-between gap-3 border-t border-neutral-200 pt-2 text-sm font-bold">
          <span>{t('cart.boxPrice')}</span>
          <span>{formatEgp(price, lang)}</span>
        </p>
      )}

      <div className="ph-no-capture mt-3 rounded-lg border border-brand-ink/10 bg-brand-cream p-3 text-sm">
        <p dir="auto">{t('cart.toLine', { name: card.cardTo })}</p>
        <p dir="auto" className="my-1 whitespace-pre-line text-base font-semibold">{card.cardMessage}</p>
        <p dir="auto">{t('cart.fromLine', { name: card.cardFrom })}</p>
        <p className="mt-2 text-neutral-600">
          {t('cart.neededBy', { date })} · {card.shipsToRecipient ? t('cart.toHer') : t('cart.toMe')}
        </p>
      </div>
      {children}
    </article>
  );
}
