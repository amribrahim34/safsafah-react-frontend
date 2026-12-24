import { Banknote, Clock, Gift, Truck } from "lucide-react";
import type { Product } from "@/types/models/product";
import type { SiteSettings } from "@/lib/api/services/settings.service";
import { EGYPT_FREE_SHIPPING_THRESHOLD, egyptShippingFee } from "@/lib/offer-shipping";
import { formatEgp } from "@/lib/format-price";
import { getFixedT } from "@/lib/i18n-helpers";

interface ProductDeliveryProps {
  product: Product;
  settings: SiteSettings;
  lang: "ar" | "en";
}

/** Shipping cost, free-shipping threshold, payment on delivery and delivery time, by the buy buttons. */
export default function ProductDelivery({ product, settings, lang }: ProductDeliveryProps) {
  const t = getFixedT(lang, "productUi");
  const fee = egyptShippingFee(product.finalPrice ?? product.price);
  const window = lang === "ar" ? settings.deliveryWindowAr : settings.deliveryWindowEn;

  const lines = [
    { Icon: Truck, text: fee === 0 ? t("delivery.freeForThis") : t("delivery.cost", { amount: formatEgp(fee, lang) }) },
    { Icon: Gift, text: t("delivery.freeFrom", { amount: formatEgp(EGYPT_FREE_SHIPPING_THRESHOLD, lang) }) },
    ...(settings.codAvailable ? [{ Icon: Banknote, text: t("delivery.cod") }] : []),
    ...(window ? [{ Icon: Clock, text: t("delivery.window", { window }) }] : []),
  ];

  return (
    <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-neutral-700 md:text-sm">
      {lines.map(({ Icon, text }) => (
        <li key={text} className="flex items-center gap-1.5">
          <Icon className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}
