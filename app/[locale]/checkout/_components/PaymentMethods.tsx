import React from "react";
import { getFixedT } from "@/lib/i18n-helpers";
import { getTrustCopy } from "@/lib/trust";
import { Language } from "@/types/models/common";
import { BrandColors } from "@/types/models/brand";

type PaymentMethod = "cod" | "card" | "wallet";

interface PaymentMethodsProps {
  lang: Language;
  brand: BrandColors;
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
}

export default function PaymentMethodsLite({ lang, brand, value, onChange }: PaymentMethodsProps) {
  const t = getFixedT(lang, 'checkout');
  const trust = getTrustCopy(lang);

  const options: { id: PaymentMethod; label: string }[] = [
    { id: "cod",    label: t('payment.cod') },
    // { id: "card",   label: t('payment.card') },
    // { id: "wallet", label: t('payment.wallet') },
  ];

  return (
    <section className="rounded-3xl border border-neutral-200 p-4 bg-white">
      <div className="font-bold text-lg mb-3">{t('payment.title')}</div>
      <div className="grid gap-2">
        {options.map((o) => (
          <label key={o.id} className="rounded-2xl border border-neutral-200 p-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="pay"
                checked={value === o.id}
                onChange={() => onChange(o.id)}
              />
              <div>
                <div className="font-semibold">{o.label}</div>
                {o.id === "cod" && (
                  <div className="text-xs text-neutral-600 mt-0.5">{trust.codNote}</div>
                )}
              </div>
            </div>
            {o.id === "cod" && (
              <span className="text-xs px-2 py-1 rounded-full" style={{ background: brand.light + "22", color: brand.dark }}>
                {t('payment.fastest')}
              </span>
            )}
          </label>
        ))}
      </div>
    </section>
  );
}
