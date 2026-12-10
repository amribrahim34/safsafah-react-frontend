import Link from 'next/link';
import { BadgeCheck, Banknote, ChevronRight, RotateCcw, Truck, type LucideIcon } from 'lucide-react';
import { getLocalizedPath } from '@/lib/localized-path';
import { TOTAL_DELIVERY_DAYS } from '@/lib/shipping-times';
import { SOURCING_PATH, fillDays, getTrustCopy, type TrustItemId } from '@/lib/trust';
import { BRAND } from '@/content/brand';

const ICONS: Record<TrustItemId, LucideIcon> = {
  distributor: BadgeCheck,
  cod: Banknote,
  returns: RotateCcw,
  delivery: Truck,
};

interface TrustSignalsProps {
  lang?: string | null;
  /** strip: a row of cards (home page). list: a compact stacked card (product, cart, checkout). */
  variant?: 'strip' | 'list';
  /** Which reassurances to show, in order. */
  items?: readonly TrustItemId[];
  /** Show the "How we choose our suppliers" link. */
  showLink?: boolean;
  /** Show the "Shop with confidence" heading (list variant). */
  showHeading?: boolean;
  /** List variant only: drop the card border and padding, for use inside a card that already has them. */
  bare?: boolean;
  className?: string;
}

const DEFAULT_ITEMS: Record<'strip' | 'list', readonly TrustItemId[]> = {
  strip: ['distributor', 'cod', 'returns', 'delivery'],
  list: ['distributor', 'cod', 'returns'],
};

/**
 * The reassurances a hesitant first-time buyer looks for: where the products come from, that
 * they can pay on delivery, and that they can send an unopened product back.
 * No hooks, so it renders on the server and inside client components alike.
 */
export default function TrustSignals({
  lang,
  variant = 'list',
  items,
  showLink = true,
  showHeading = true,
  bare = false,
  className = '',
}: TrustSignalsProps) {
  const locale = lang === 'en' ? 'en' : 'ar';
  const t = getTrustCopy(locale);
  const ids = items ?? DEFAULT_ITEMS[variant];
  const sourcingHref = getLocalizedPath(SOURCING_PATH, locale);

  const entries = ids.map((id) => ({
    id,
    Icon: ICONS[id],
    title: t.items[id].title,
    desc: fillDays(t.items[id].desc, TOTAL_DELIVERY_DAYS.min, TOTAL_DELIVERY_DAYS.max),
  }));

  const learnMore = showLink && (
    <Link
      href={sourcingHref}
      className="inline-flex items-center gap-1 text-sm font-semibold hover:underline"
      style={{ color: BRAND.primary }}
    >
      {t.learnMore}
      <ChevronRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
    </Link>
  );

  if (variant === 'strip') {
    return (
      <div className={className}>
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {entries.map(({ id, Icon, title, desc }) => (
            <li
              key={id}
              className="rounded-2xl border border-neutral-200 p-3 shadow-sm flex items-start gap-3"
              style={id === 'distributor' ? { background: `${BRAND.primary}0d`, borderColor: `${BRAND.primary}40` } : { background: '#fff' }}
            >
              <Icon className="w-5 h-5 mt-0.5 shrink-0" style={{ color: BRAND.primary }} aria-hidden="true" />
              <div>
                <div className="font-semibold text-sm">{title}</div>
                <div className="text-xs text-neutral-600 leading-snug mt-0.5">{desc}</div>
              </div>
            </li>
          ))}
        </ul>
        {learnMore && <div className="mt-3">{learnMore}</div>}
      </div>
    );
  }

  return (
    <div className={`${bare ? '' : 'rounded-2xl border border-neutral-200 bg-white p-4'} ${className}`}>
      {showHeading && <div className="font-bold text-sm mb-3">{t.heading}</div>}
      <ul className="space-y-3">
        {entries.map(({ id, Icon, title, desc }) => (
          <li key={id} className="flex items-start gap-3">
            <span
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
              style={{ background: `${BRAND.primary}14` }}
            >
              <Icon className="w-4 h-4" style={{ color: BRAND.primary }} aria-hidden="true" />
            </span>
            <div>
              <div className="font-semibold text-sm">{title}</div>
              <div className="text-xs text-neutral-600 leading-snug mt-0.5">{desc}</div>
            </div>
          </li>
        ))}
      </ul>
      {learnMore && <div className="mt-3 pt-3 border-t border-neutral-100">{learnMore}</div>}
    </div>
  );
}
