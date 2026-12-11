"use client";

import { useRef, useState } from "react";
import { X, ShoppingBag } from "lucide-react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/store";
import { setAuthData } from "@/store/slices/authSlice";
import { ordersService, ApiException } from "@/lib/api";
import { showProductToast } from "@/lib/swal";
import { purchase as fbPurchase } from "@/lib/fbpixel";
import {
  pushPurchase,
  mapOrderItemsToPurchaseItems,
  resolveMerchantItemId,
  type OrderItemLike,
} from "@/lib/gtmPurchase";
import posthog from "@/lib/posthog-client";
import { isValidEgyptianMobile, normalizeEgyptianMobile } from "@/lib/phone";
import { calculateShipping } from "@/components/landing/types";
import type { User } from "@/types";

interface GuestOrderModalProps {
  productId: number;
  /** Shown in the summary so the shopper sees what they are ordering. */
  productName?: string;
  /** Price of one unit, to show shipping and the total to pay on delivery before confirming. */
  unitPrice?: number;
  lang: "ar" | "en";
  brand: { primary: string; dark: string; light: string };
  onClose: () => void;
}

const LABELS = {
  ar: {
    title: "اشتري الأن",
    name: "الاسم",
    namePlaceholder: "أدخل اسمك الكامل",
    mobile: "رقم الجوال",
    mobilePlaceholder: "أدخل رقم جوالك",
    address: "العنوان",
    addressPlaceholder: "أدخل عنوان التوصيل",
    submit: "تأكيد الطلب",
    submitting: "جاري الإرسال...",
    success: "تم إرسال طلبك بنجاح!",
    required: "يرجى ملء جميع الحقول المطلوبة",
    mobileInvalid: "رقم الجوال غير صحيح. اكتبي 11 رقمًا يبدأ بـ 010 أو 011 أو 012 أو 015",
    network: "تعذّر الاتصال بالخادم. تأكدي من اتصال الإنترنت ثم حاولي مرة أخرى.",
    product: "المنتج",
    shipping: "الشحن",
    free: "مجاني",
    total: "الإجمالي عند الاستلام",
    cod: "الدفع عند الاستلام",
  },
  en: {
    title: "Order Now",
    name: "Full Name",
    namePlaceholder: "Enter your full name",
    mobile: "Mobile Number",
    mobilePlaceholder: "Enter your mobile number",
    address: "Delivery Address",
    addressPlaceholder: "Enter your delivery address",
    submit: "Confirm Order",
    submitting: "Submitting...",
    success: "Your order was placed successfully!",
    required: "Please fill in all required fields",
    mobileInvalid: "Invalid mobile number. Enter 11 digits starting with 010, 011, 012 or 015",
    network: "Could not reach the server. Check your connection and try again.",
    product: "Product",
    shipping: "Shipping",
    free: "Free",
    total: "Total on delivery",
    cod: "Pay on delivery",
  },
};

export default function GuestOrderModal({
  productId,
  productName,
  unitPrice,
  lang,
  brand,
  onClose,
}: GuestOrderModalProps) {
  const dispatch = useDispatch<AppDispatch>();
  const isRtl = lang === "ar";
  const t = LABELS[lang];

  const [customerName, setCustomerName] = useState("");
  const [customerMobile, setCustomerMobile] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileError, setMobileError] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const shipping = unitPrice !== undefined ? calculateShipping(unitPrice) : null;
  const total = unitPrice !== undefined && shipping !== null ? unitPrice + shipping : null;
  const money = (n: number) =>
    new Intl.NumberFormat(isRtl ? "ar-EG" : "en-EG", {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }).format(n);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submittingRef.current) return;
    setError(null);
    setMobileError(null);

    if (!customerName.trim() || !customerMobile.trim() || !customerAddress.trim()) {
      setError(t.required);
      return;
    }
    if (!isValidEgyptianMobile(customerMobile)) {
      setMobileError(t.mobileInvalid);
      document.getElementById("guest-order-mobile")?.focus();
      posthog.capture("order_form_validation_failed", { fields: ["mobile"], source: "product_card_modal" });
      return;
    }

    submittingRef.current = true;
    setIsLoading(true);
    try {
      const result = await ordersService.guestOrder({
        customerName: customerName.trim(),
        customerMobile: normalizeEgyptianMobile(customerMobile),
        customerAddress: customerAddress.trim(),
        paymentType: "CASH_ON_DELIVERY",
        items: [{ product_id: productId, quantity: 1 }],
      });

      const mappedUser: User = {
        id: result.user.id.toString(),
        name: result.user.name,
        email: result.user.email,
        phone: result.user.mobile,
        tier: "Bronze",
        points: result.user.points,
        addresses: result.user.addresses,
      };

      dispatch(setAuthData({ user: mappedUser, token: result.token }));

      const orderTotal = Number(result.order?.total);
      const resolvedTotal = Number.isFinite(orderTotal) ? orderTotal : 0;
      const orderShipping = Number(result.order?.shipping);
      const resolvedShipping = Number.isFinite(orderShipping) ? orderShipping : 0;

      fbPurchase(result.order?.id, resolvedTotal);

      const orderItemsFromApi = mapOrderItemsToPurchaseItems(
        (result.order as { items?: OrderItemLike[] } | undefined)?.items
      );
      const purchaseItems =
        orderItemsFromApi.length > 0
          ? orderItemsFromApi
          : [
              {
                item_id: resolveMerchantItemId(productId),
                item_name: "",
                item_brand: "",
                price: resolvedTotal,
                quantity: 1,
              },
            ];

      pushPurchase({
        orderId: result.order?.id,
        total: resolvedTotal,
        shipping: resolvedShipping,
        items: purchaseItems,
      });

      // This path used to skip order_placed, so these orders were missing from the funnel.
      posthog.capture("order_placed", {
        order_id: result.order?.id,
        product_id: productId,
        total: resolvedTotal,
        item_count: 1,
        source: "product_card_modal",
      });

      showProductToast(t.success, isRtl);
      onClose();
    } catch (err) {
      posthog.capture("order_placement_failed", {
        product_id: productId,
        status_code: err instanceof ApiException ? err.statusCode : undefined,
        error_message: err instanceof Error ? err.message : String(err),
        source: "product_card_modal",
      });
      if (err instanceof ApiException && !err.statusCode) {
        setError(t.network);
      } else if (err instanceof ApiException && err.errors && Object.keys(err.errors).length > 0) {
        setError(Object.values(err.errors).flat().join("\n"));
      } else {
        setError(err instanceof Error ? err.message : t.required);
      }
    } finally {
      submittingRef.current = false;
      setIsLoading(false);
    }
  }

  const inputClass =
    "w-full min-h-11 border border-gray-200 rounded-lg px-3 py-2 text-base sm:text-sm focus:outline-none focus:ring-2 focus:border-transparent transition-shadow";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet on mobile, centered modal on desktop */}
      <div className="relative w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-xl overflow-hidden sm:mx-4">
        {/* Drag handle — mobile only */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-gray-300" />
        </div>

        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-3 bg-brand" >
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <ShoppingBag className="w-5 h-5" />
            <span>{t.title}</span>
          </div>
          <button
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center text-white hover:opacity-75 transition-opacity"
            aria-label={isRtl ? "إغلاق" : "Close"}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-5 py-4 space-y-3">
          {/* Name */}
          <div>
            <label htmlFor="guest-order-name" className="block text-xs font-semibold text-gray-600 mb-1 text-start">
              {t.name} <span className="text-red-500">*</span>
            </label>
            <input
              id="guest-order-name"
              name="name"
              autoComplete="name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder={t.namePlaceholder}
              className={inputClass}
              disabled={isLoading}
              required
            />
          </div>

          {/* Mobile */}
          <div>
            <label htmlFor="guest-order-mobile" className="block text-xs font-semibold text-gray-600 mb-1 text-start">
              {t.mobile} <span className="text-red-500">*</span>
            </label>
            <input
              id="guest-order-mobile"
              name="tel"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              value={customerMobile}
              onChange={(e) => {
                setCustomerMobile(e.target.value);
                if (mobileError) setMobileError(null);
              }}
              placeholder="01xxxxxxxxx"
              aria-invalid={mobileError ? true : undefined}
              aria-describedby={mobileError ? "guest-order-mobile-error" : undefined}
              className={`${inputClass} ${mobileError ? "border-red-400" : ""}`}
              disabled={isLoading}
              required
            />
            {mobileError && (
              <p id="guest-order-mobile-error" role="alert" className="mt-1 text-xs text-red-600 text-start">
                {mobileError}
              </p>
            )}
          </div>

          {/* Address */}
          <div>
            <label htmlFor="guest-order-address" className="block text-xs font-semibold text-gray-600 mb-1 text-start">
              {t.address} <span className="text-red-500">*</span>
            </label>
            <textarea
              id="guest-order-address"
              name="street-address"
              autoComplete="street-address"
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              placeholder={t.addressPlaceholder}
              className={`${inputClass} resize-none`}
              rows={2}
              disabled={isLoading}
              required
            />
          </div>

          {/* What they will pay: shipping and the total are shown before they confirm */}
          {total !== null && shipping !== null && unitPrice !== undefined && (
            <div className="rounded-xl bg-gray-50 px-3 py-2 text-sm space-y-1">
              {productName && (
                <div className="flex justify-between gap-3">
                  <span className="text-gray-600 truncate">{productName}</span>
                  <span className="font-semibold shrink-0">{money(unitPrice)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">{t.shipping}</span>
                <span className="font-semibold">{shipping === 0 ? t.free : money(shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-1">
                <span className="font-bold">{t.total}</span>
                <span className="font-extrabold">{money(total)}</span>
              </div>
              <div className="text-xs text-gray-500">{t.cod}</div>
            </div>
          )}

          {/* Error */}
          {error && (
            <p role="alert" className="text-red-600 text-sm text-start whitespace-pre-line">{error}</p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full min-h-12 rounded-xl text-white py-2.5 font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 bg-brand"
            
          >
            {isLoading ? t.submitting : t.submit}
          </button>

          {/* Spacer to clear the fixed BottomTabs nav on mobile */}
          <div className="h-16 sm:hidden" />
        </form>
      </div>
    </div>
  );
}
