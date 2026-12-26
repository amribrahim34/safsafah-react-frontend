import Image from 'next/image';
import { giftBoxHref } from '@/lib/gift-pages';
import type { GiftCard as Card } from '@/types/api/gift-page.types';

interface Props {
  card: Card;
  label: string | null;
  recipient: string;
  pageSlug: string;
  position: number;
  choose: string;
  soldOut: string;
  currency: string;
  eager: boolean;
}

export default function GiftCard({ card, label, recipient, pageSlug, position, choose, soldOut, currency, eager }: Props) {
  return (
    <article className="flex h-full flex-col rounded-3xl p-[18px]" style={{ background: card.cardColor ?? '#f5f5f4' }}>
      {card.featured && label && (
        <p className="mb-1.5 self-start rounded-lg bg-white px-3 py-[5px] text-[15px] font-bold">{label}</p>
      )}

      <div className="flex h-[146px] items-end justify-center gap-[7px]">
        {card.steps.map((step, i) =>
          step.url ? (
            <Image
              key={i}
              src={step.url}
              alt=""
              width={step.width || 80}
              height={step.height || 110}
              loading={eager ? 'eager' : 'lazy'}
              className="min-w-0 shrink object-contain object-bottom drop-shadow-[0_5px_5px_rgba(22,48,45,.18)]"
              style={{ height: step.height || 110, width: step.width || 80 }}
            />
          ) : null,
        )}
      </div>

      <h3 className="mt-[18px] text-balance text-xl font-extrabold leading-normal">{card.line}</h3>
      <p className="mb-3 mt-1 text-[15px] leading-normal text-neutral-700">{card.name}</p>
      <ol className="mb-4 flex flex-col gap-1">
        {card.steps.map((step, i) => (
          <li key={i} className="flex gap-2.5 text-base leading-[1.6]">
            <span className="font-extrabold">{i + 1}</span>
            <span>{step.label}</span>
          </li>
        ))}
      </ol>

      <div className="mt-auto flex items-center justify-between gap-3">
        <p className="whitespace-nowrap text-[22px] font-black">
          {new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(card.price)} {currency}
        </p>
        {card.available ? (
          // A plain link on purpose: it works before any script has loaded.
          <a
            href={giftBoxHref(card.slug, recipient, pageSlug)}
            data-gift="box"
            data-box={card.slug}
            data-position={position}
            data-price={card.price}
            aria-label={`${choose}: ${card.name}`}
            className={`flex h-12 max-w-[150px] flex-auto items-center justify-center rounded-xl text-[17px] font-extrabold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
              card.featured ? 'bg-brand text-white hover:bg-brand-dark' : 'bg-white text-brand-ink hover:bg-neutral-50'
            }`}
          >
            {choose}
          </a>
        ) : (
          <p className="text-[15px] font-bold text-neutral-700">{soldOut}</p>
        )}
      </div>
    </article>
  );
}
