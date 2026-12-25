'use client';
import React from "react";
import { useParams } from "next/navigation";
import { getFixedT } from "@/lib/i18n-helpers";
import DeliveryETA from "../product_details/DeliveryETA";
import TrustSignals from "../trust/TrustSignals";
import type { TrustItemId } from "@/lib/trust";

interface OrderSummaryProps {
  brand: { primary: string };
  fmt: (n: number) => string;
  subtotal: number;
  /** Gift box wrapping. */
  packaging?: number;
  discount: number;
  /** EGP taken off with loyalty points (checkout only). */
  pointsDiscount?: number;
  pointsDiscountLabel?: string;
  shipping: number;
  total: number;
  onCheckout?: () => void;
  checkoutButton?: React.ReactNode;
  /** Reassurances to show under the totals (cart and checkout choose their own). Omit for none. */
  trustItems?: readonly TrustItemId[];
}

interface RowProps {
  label: string;
  value: string;
  bold?: boolean;
}

export default function OrderSummary({ brand, fmt, subtotal, packaging = 0, discount, pointsDiscount = 0, pointsDiscountLabel, shipping, total, onCheckout, checkoutButton, trustItems }: OrderSummaryProps) {
  const params = useParams();
  const locale = params?.locale as string | undefined;
  const lang = (locale === 'en' || locale === 'ar') ? locale : 'ar';

  const t = getFixedT(lang, 'cart');

  return (
    <div className="rounded-3xl border border-neutral-200 p-4 bg-neutral-50">
      <div className="font-bold text-lg mb-3">{t('order_summary')}</div>

      <div className="space-y-2 text-sm">
        <Row label={t('subtotal')} value={fmt(subtotal)} />
        {discount > 0 && (
          <Row label={t('discount')} value={`– ${fmt(discount)}`} />
        )}
        {pointsDiscount > 0 && (
          <Row label={pointsDiscountLabel ?? t('discount')} value={`– ${fmt(pointsDiscount)}`} />
        )}
        {packaging > 0 && (
          <Row label={getFixedT(lang, 'boxes')('cart.packaging')} value={fmt(packaging)} />
        )}
        <Row label={t('shipping')} value={shipping === 0 ? t('free') : fmt(shipping)} />
        <div className="h-px bg-neutral-200 my-2" />
        <Row bold label={t('total')} value={fmt(total)} />
      </div>

      {checkoutButton && (
        <div className="mt-4">
          {checkoutButton}
        </div>
      )}

      {onCheckout && !checkoutButton && (
        <div className="mt-4">
          <button onClick={onCheckout} className="w-full px-5 py-3 rounded-2xl text-white font-semibold" style={{ background: brand.primary }}>
            {t('checkout')}
          </button>
          <div className="text-xs text-neutral-500 mt-2">
            {t('payment_info')}
          </div>
        </div>
      )}

      {trustItems && trustItems.length > 0 && (
        <TrustSignals lang={lang} variant="list" items={trustItems} className="mt-4" />
      )}

      <div className="mt-4">
        <DeliveryETA lang={lang} />
      </div>
    </div>
  );
}

function Row({ label, value, bold }: RowProps) {
  return (
    <div className={`flex items-center justify-between ${bold ? "font-extrabold" : ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
