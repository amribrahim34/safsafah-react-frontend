import { useIsClient } from "@/hooks/useIsClient";
import { getFixedT } from '@/lib/i18n-helpers';

const DELIVERY_DAYS = 7;

interface DeliveryETAProps {
  lang: string;
}

function estimatedDeliveryDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + DELIVERY_DAYS);
  return date.toLocaleDateString('en-GB');
}

/** "Get it by <date>". The date depends on today, so it is only shown once the page is in the browser. */
export default function DeliveryETA({ lang }: DeliveryETAProps) {
  const t = getFixedT(lang, 'productUi');
  const eta = useIsClient() ? estimatedDeliveryDate() : "";

  return (
    <div className="rounded-2xl border border-neutral-200 p-3 text-sm bg-white">
      <div className="font-semibold">{t('deliveryETA.estimatedDelivery')}</div>
      <div className="text-neutral-600">
        {lang === "ar" ? `الوصول بحلول ${eta} (القاهرة/الجيزة)` : `Get it by ${eta} in Cairo/Giza`}
      </div>
    </div>
  );
}
