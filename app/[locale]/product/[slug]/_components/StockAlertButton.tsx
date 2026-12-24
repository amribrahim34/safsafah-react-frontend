'use client';

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Check } from "lucide-react";
import { ApiException } from "@/lib/api/client";
import { requestStockAlert } from "@/lib/api/services/stock-alerts.service";
import { stockAlertBody, stockAlertRefusal } from "@/lib/stock-alert";
import { getFixedT } from "@/lib/i18n-helpers";
import { useAppSelector } from "@/store/hooks";
import type { BrandColors } from "../types";

export const STOCK_ALERT_ID = "stock-alert";

interface StockAlertButtonProps {
  productId: string | number;
  brand: BrandColors;
  lang: string;
}

/** "Notify me when available": one tap when signed in, an email form for guests. */
export default function StockAlertButton({ productId, brand, lang }: StockAlertButtonProps) {
  const t = getFixedT(lang, "productUi");
  const signedIn = useAppSelector((state) => state.auth.isAuthenticated);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<"subscribed" | "available" | null>(null);
  const router = useRouter();
  const [errors, setErrors] = useState<{ email?: string; mobile?: string; form?: string }>({});

  const send = async () => {
    setSending(true);
    setErrors({});
    try {
      await requestStockAlert(productId, stockAlertBody({ email, mobile }));
      setDone("subscribed");
    } catch (error) {
      const fields = error instanceof ApiException ? error.errors : undefined;
      // The page can be a cached copy from before the restock: reload it to get "add to cart".
      if (stockAlertRefusal(fields) === "available") {
        setDone("available");
        router.refresh();
        return;
      }
      // An expired session is treated as a guest by the API, which then wants an email.
      if (fields?.email) setOpen(true);
      setErrors({
        email: fields?.email ? t("stockAlert.invalidEmail") : undefined,
        mobile: fields?.mobile ? t("stockAlert.invalidMobile") : undefined,
        form: stockAlertRefusal(fields) === "fields" ? undefined : t("stockAlert.failed"),
      });
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <p id={STOCK_ALERT_ID} role="status" className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-neutral-100 px-5 py-3 font-semibold">
        <Check className="h-4 w-4" aria-hidden="true" />
        {t(done === "available" ? "stockAlert.available" : "stockAlert.done")}
      </p>
    );
  }

  const buttonClass =
    "inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 font-semibold text-white disabled:opacity-50";

  if (!open) {
    return (
      <div id={STOCK_ALERT_ID} className="flex-1">
        <button
          type="button"
          className={buttonClass}
          style={{ background: brand.primary }}
          disabled={sending}
          onClick={() => (signedIn ? void send() : setOpen(true))}
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {sending ? t("stockAlert.sending") : t("stockAlert.notify")}
        </button>
        {errors.form && <p role="alert" className="mt-2 text-sm text-red-600">{errors.form}</p>}
      </div>
    );
  }

  const inputClass = "mt-1 w-full rounded-xl border border-neutral-300 px-3 py-2";

  return (
    <form
      id={STOCK_ALERT_ID}
      className="flex-1 space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
    >
      <label className="block text-sm font-semibold">
        {t("stockAlert.email")}
        <input
          type="email"
          required
          dir="ltr"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputClass}
        />
      </label>
      {errors.email && <p role="alert" className="text-sm text-red-600">{errors.email}</p>}
      <label className="block text-sm font-semibold">
        {t("stockAlert.mobileOptional")}
        <input
          type="tel"
          dir="ltr"
          autoComplete="tel"
          value={mobile}
          onChange={(event) => setMobile(event.target.value)}
          className={inputClass}
        />
      </label>
      {errors.mobile && <p role="alert" className="text-sm text-red-600">{errors.mobile}</p>}
      {errors.form && <p role="alert" className="text-sm text-red-600">{errors.form}</p>}
      <button type="submit" className={buttonClass} style={{ background: brand.primary }} disabled={sending}>
        {sending ? t("stockAlert.sending") : t("stockAlert.notify")}
      </button>
    </form>
  );
}
