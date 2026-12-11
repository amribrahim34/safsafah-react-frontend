'use client';

import React, { useState, useRef, useEffect, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import posthog from "@/lib/posthog-client";
import { purchase as fbPurchase } from "@/lib/fbpixel";
import {
  pushPurchase,
  mapOrderItemsToPurchaseItems,
  resolveMerchantItemId,
  type OrderItemLike,
} from "@/lib/gtmPurchase";
import { BRAND } from "@/content/brand";
import { useDir } from "@/hooks/useDir";
import { getFixedT } from "@/lib/i18n-helpers";
import { useCheckoutValidation } from "@/hooks/useCheckoutValidation";
import { useGuestProducts } from "@/hooks/useGuestProducts";
import { useParams, useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchCart, clearLocalCart } from "@/store/slices/cartsSlice";
import { createOrder } from "@/store/slices/ordersSlice";
import { fetchUserProfile, setAuthData } from "@/store/slices/authSlice";
import { ordersService, ApiException } from "@/lib/api";
import { localStorageManager } from "@/lib/localStorageManager";
import { normalizeEgyptianMobile } from "@/lib/phone";
import { buildAuthUrl } from "@/lib/auth-redirect";
import { getPendingPromo } from "@/lib/pending-promo";
import type { User, Order } from "@/types";
import { AddressResponse } from "@/types/models/common";
import { CreateOrderApiRequest } from "@/types/models/order";

import FloatingCart from "@/components/appchrome/FloatingCart";
import EmptyCart from "@/components/cart/EmptyCart";

import OrderSummary from "@/components/cart/OrderSummary";
import PaymentMethods from "./_components/PaymentMethods";
import CheckoutForm, { CheckoutFormData } from "./_components/CheckoutForm";
import MobileCheckoutButton from "./_components/MobileCheckoutButton";
import ErrorToast from "@/components/notifications/ErrorToast";
import { settingsService, SiteSettings } from '@/lib/api/services/settings.service';

type PaymentMethod = "cod" | "card" | "wallet";

const FREE_SHIPPING_THRESHOLD = 2000;
const SHIPPING_FEE = 50;

export default function CheckoutQuickPage() {
  const params = useParams();
  const locale = params?.locale as string | undefined;
  const lang = (locale === 'en' || locale === 'ar') ? locale : 'ar';

  const t = getFixedT(lang, 'checkout');

  useDir();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { cart, localItems } = useAppSelector((state) => state.cart);
  const { isLoading: isCreatingOrder } = useAppSelector((state) => state.orders);
  const user = useAppSelector((state) => state.auth.user);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const isGuest = !isAuthenticated;

  // The guest cart lives in localStorage and is loaded into Redux by GuestDataInitializer after
  // mount, so wait one tick before deciding that a guest's cart is empty.
  const guestReady = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    // Only signed-in shoppers have a server cart. Asking for it as a guest returns 401.
    const token = localStorage.getItem('auth_token');
    if (token) {
      dispatch(fetchCart());
      dispatch(fetchUserProfile());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  useEffect(() => {
    settingsService.getSettings().then(setSiteSettings).catch(() => {});
  }, []);

  const walletNumber = siteSettings?.mobile || "—";

  const { products: guestProducts, loading: guestLoading } = useGuestProducts(localItems, isGuest);
  const guestLines = useMemo(
    () =>
      localItems.flatMap((li) => {
        const p = guestProducts.find((prod) => prod.id === li.productId);
        if (!p) return [];
        return [{
          productId: li.productId,
          quantity: li.quantity,
          price: p.finalPrice ?? p.price,
          name: lang === 'ar' ? p.nameAr : p.nameEn,
        }];
      }),
    [localItems, guestProducts, lang],
  );

  const subtotal = isGuest
    ? guestLines.reduce((sum, l) => sum + l.price * l.quantity, 0)
    : cart?.items?.reduce((sum, item) => sum + item.productPrice * item.quantity, 0) || cart?.totalPrice || 0;
  const itemsTotal = isGuest
    ? subtotal
    : cart?.items?.reduce((sum, item) => sum + item.subtotal, 0) || cart?.totalPrice || 0;
  const discount = isGuest ? 0 : Math.max(0, subtotal - itemsTotal) + (cart?.discountAmount || 0);
  const shipping = (subtotal - discount) >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = Math.max(0, subtotal - discount + shipping);
  const itemCount = isGuest ? guestLines.length : cart?.items?.length ?? 0;
  const fmt = (n: number): string =>
    new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en-EG", {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }).format(n);

  const [formData, setFormData] = useState<CheckoutFormData>({
    fullName: "",
    mobile: "",
    address: "",
    notes: "",
    coords: null,
    geoLabel: "",
  });
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [selectedAddressId, setSelectedAddressId] = useState<number | "new" | null>(null);

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        fullName: user.name || "",
        mobile: user.phone || "",
      }));

      // A saved address with no text would be sent without an address and rejected by the
      // server, and its text box is hidden. Offer the new-address form in that case.
      const firstAddress = user.addresses?.[0];
      if (firstAddress && (firstAddress.details || "").trim()) {
        setSelectedAddressId(firstAddress.id);
        setFormData((prev) => ({
          ...prev,
          address: firstAddress.details || "",
          notes: firstAddress.notes || "",
          coords: {
            lat: firstAddress.latitude,
            lng: firstAddress.longitude,
          },
        }));
      } else {
        setSelectedAddressId("new");
      }
    }
  }, [user]);

  const handleAddressSelect = (address: AddressResponse | "new") => {
    if (address === "new" || !(address.details || "").trim()) {
      setSelectedAddressId("new");
      setFormData((prev) => ({
        ...prev,
        address: "",
        notes: "",
        coords: null,
        geoLabel: "",
      }));
    } else {
      setSelectedAddressId(address.id);
      setFormData((prev) => ({
        ...prev,
        address: address.details || "",
        notes: address.notes || "",
        coords: {
          lat: address.latitude,
          lng: address.longitude,
        },
      }));
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<{ id?: string | number; total: number; mobile: string } | null>(null);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  // Closes the gap between the tap and `isSubmitting` becoming true, so a double tap cannot
  // place two orders.
  const submittingRef = useRef(false);

  const submitBtnRef = useRef<HTMLButtonElement>(null);

  const {
    fieldErrors,
    validateField,
    clearFieldError,
    setFieldError,
  } = useCheckoutValidation(lang);

  const handleFieldChange = (field: string, value: string | { lat: number; lng: number } | null) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if ((fieldErrors as Record<string, string>)[field]) {
      clearFieldError(field);
    }
  };

  const handleFieldBlur = (field: string, value: string) => {
    const error = validateField(field, value);
    setFieldError(field, error);
  };

  const selectedSavedAddress =
    selectedAddressId && selectedAddressId !== "new"
      ? user?.addresses?.find((addr) => addr.id === selectedAddressId)
      : undefined;
  const resolvedAddress = (formData.address || selectedSavedAddress?.details || "").trim();
  const isUsingSavedAddress = Boolean(selectedSavedAddress && resolvedAddress);

  const hasFieldErrors = Object.values(fieldErrors as Record<string, string>).some(Boolean);
  const pendingPromo = isGuest ? getPendingPromo() : null;

  /**
   * Checks every field at once and shows each problem next to its field, then moves focus to the
   * first one. Replaces a disabled button that gave no hint about what was missing.
   */
  const validateAll = (): boolean => {
    const errors: Record<"fullName" | "mobile" | "address", string> = {
      fullName: validateField("fullName", formData.fullName),
      mobile: validateField("mobile", formData.mobile),
      address: isUsingSavedAddress ? "" : validateField("address", formData.address),
    };
    (Object.keys(errors) as Array<keyof typeof errors>).forEach((key) => setFieldError(key, errors[key]));

    const firstInvalid = (Object.keys(errors) as Array<keyof typeof errors>).find((key) => errors[key]);
    if (!firstInvalid) return true;

    document.getElementById(`checkout-${firstInvalid}`)?.focus();
    setErrorMessage(t('errorSummary'));
    setShowError(true);
    posthog.capture('checkout_validation_failed', {
      fields: (Object.keys(errors) as Array<keyof typeof errors>).filter((key) => errors[key]),
      guest: isGuest,
    });
    return false;
  };

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    if (!validateAll()) return;

    if (payment === "wallet") {
      const walletParams = new URLSearchParams({
        lang,
        total: total.toString(),
        mobile: formData.mobile,
        fullName: formData.fullName,
        orderRef: `SFS-${Date.now()}`,
        walletNumber: walletNumber,
      });
      router.push(`/${lang}/wallet-payment?${walletParams.toString()}`);
      return;
    }

    if (isGuest && guestLines.length === 0) {
      setErrorMessage(t('messages.orderFailed'));
      setShowError(true);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    const mobile = normalizeEgyptianMobile(formData.mobile);

    const paymentTypeMap: Record<PaymentMethod, CreateOrderApiRequest["paymentType"]> = {
      cod: "CASH_ON_DELIVERY",
      card: "CREDIT_CARD",
      wallet: "WALLET",
    };

    try {
      let orderResult: Order | undefined;

      if (isGuest) {
        const result = await ordersService.guestOrder({
          customerName: formData.fullName.trim(),
          customerMobile: mobile,
          customerAddress: formData.address.trim(),
          deliveryNotes: formData.notes.trim() || undefined,
          paymentType: "CASH_ON_DELIVERY",
          items: guestLines.map((l) => ({ product_id: l.productId, quantity: l.quantity })),
        });
        orderResult = result.order;

        // Empty the guest cart BEFORE signing in. AuthSyncInitializer copies a guest cart into
        // the account's server cart on sign-in, which would put the items just ordered back in.
        localStorageManager.clearCart();
        dispatch(clearLocalCart());

        const mappedUser: User = {
          id: result.user.id.toString(),
          name: result.user.name,
          email: result.user.email,
          phone: result.user.mobile,
          tier: 'Bronze',
          points: result.user.points,
          addresses: result.user.addresses,
        };
        dispatch(setAuthData({ user: mappedUser, token: result.token }));
      } else {
        const rawLat = formData.coords?.lat ?? selectedSavedAddress?.latitude;
        const rawLng = formData.coords?.lng ?? selectedSavedAddress?.longitude;
        const latitude =
          rawLat !== null && rawLat !== undefined && String(rawLat).trim() !== ""
            ? String(rawLat)
            : "0";
        const longitude =
          rawLng !== null && rawLng !== undefined && String(rawLng).trim() !== ""
            ? String(rawLng)
            : "0";

        const orderData: CreateOrderApiRequest = {
          customerName: formData.fullName,
          customerMobile: mobile,
          deliveryNotes: formData.notes || undefined,
          paymentType: paymentTypeMap[payment],
        };

        if (isUsingSavedAddress) {
          orderData.addressId = selectedAddressId as number;
          orderData.customerAddress = resolvedAddress;
          orderData.latitude = latitude;
          orderData.longitude = longitude;
        } else {
          orderData.customerAddress = formData.address;
          orderData.latitude = latitude;
          orderData.longitude = longitude;
        }

        orderResult = await dispatch(createOrder(orderData)).unwrap();
      }

      posthog.capture('order_placed', {
        order_id: orderResult?.id,
        payment_method: payment,
        total,
        subtotal,
        discount,
        shipping,
        item_count: itemCount,
        source: isGuest ? 'checkout_guest' : 'checkout',
      });
      fbPurchase(orderResult?.id, total);

      const orderItemsFromApi = mapOrderItemsToPurchaseItems(
        (orderResult as { items?: OrderItemLike[] } | undefined)?.items
      );
      const purchaseItems =
        orderItemsFromApi.length > 0
          ? orderItemsFromApi
          : isGuest
            ? guestLines.map((l) => ({
                item_id: resolveMerchantItemId(l.productId),
                item_name: l.name,
                item_brand: '',
                price: l.price,
                quantity: l.quantity,
              }))
            : (cart?.items ?? []).map((item) => ({
                item_id: resolveMerchantItemId(item.productId),
                item_name: item.productNameEn || item.productNameAr || '',
                item_brand: '',
                price: item.quantity > 0 ? item.subtotal / item.quantity : item.productPrice,
                quantity: item.quantity,
              }));

      const orderTotal = Number(orderResult?.total);
      const orderShipping = Number(orderResult?.shipping);
      const resolvedTotal = Number.isFinite(orderTotal) ? orderTotal : total;
      pushPurchase({
        orderId: orderResult?.id,
        total: resolvedTotal,
        shipping: Number.isFinite(orderShipping) ? orderShipping : shipping,
        items: purchaseItems,
      });

      // Signed-in shoppers: refresh the (now empty) server cart. For a guest the sign-in above
      // makes AuthSyncInitializer load the cart and profile.
      if (!isGuest) await dispatch(fetchCart());

      setPlacedOrder({ id: orderResult?.id, total: resolvedTotal, mobile });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      posthog.captureException(error);
      posthog.capture('order_placement_failed', {
        payment_method: payment,
        total,
        guest: isGuest,
        status_code: error instanceof ApiException ? error.statusCode : undefined,
        error_message: (error as Error)?.message || String(error),
        source: isGuest ? 'checkout_guest' : 'checkout',
      });
      console.error("Order creation failed:", error);
      const noAnswer = error instanceof ApiException && !error.statusCode;
      setErrorMessage(
        noAnswer
          ? lang === 'ar'
            ? 'تعذّر الاتصال بالخادم. تأكدي من اتصال الإنترنت ثم حاولي مرة أخرى.'
            : 'Could not reach the server. Check your connection and try again.'
          : t('messages.orderFailed'),
      );
      setShowError(true);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <main className="min-h-screen bg-white text-neutral-900">
        <div className="max-w-xl mx-auto px-4 py-10 text-center">
          <div
            role="status"
            className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8"
          >
            <h1 className="text-2xl font-extrabold text-emerald-900">{t('confirmation.title')}</h1>
            {placedOrder.id !== undefined && placedOrder.id !== null && (
              <p className="mt-3 text-sm text-emerald-900">
                {t('confirmation.orderNumber')}: <span className="font-bold">#{placedOrder.id}</span>
              </p>
            )}
            <p className="mt-1 text-sm text-emerald-900">
              {t('confirmation.total')}: <span className="font-bold">{fmt(placedOrder.total)}</span>
            </p>
            <p className="mt-4 text-sm text-neutral-700">
              {t('confirmation.callNotice', { mobile: placedOrder.mobile })}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={`/${lang}/catalog`}
              className="inline-flex min-h-11 items-center rounded-2xl px-5 font-semibold text-white"
              style={{ background: BRAND.primary }}
            >
              {t('confirmation.continue')}
            </Link>
            <Link
              href={`/${lang}/orders`}
              className="inline-flex min-h-11 items-center rounded-2xl border px-5 font-semibold"
              style={{ borderColor: BRAND.primary, color: BRAND.primary }}
            >
              {t('confirmation.myOrders')}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const guestCartLoading = isGuest && (!guestReady || guestLoading);
  const guestCartEmpty = isGuest && guestReady && !guestLoading && guestLines.length === 0;

  if (guestCartLoading) {
    return (
      <main className="min-h-screen bg-white">
        <div className="flex justify-center items-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neutral-900" />
        </div>
      </main>
    );
  }

  if (guestCartEmpty) {
    return (
      <main className="min-h-screen bg-white text-neutral-900">
        <div className="max-w-xl mx-auto px-4 py-10">
          <EmptyCart brand={BRAND} />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-neutral-900">
      {showError && (
        <ErrorToast
          message={errorMessage}
          onClose={() => setShowError(false)}
        />
      )}

      <form
        onSubmit={placeOrder}
        noValidate
        className="max-w-7xl mx-auto px-4 pt-6 pb-28 md:pb-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_420px]"
      >
        {/* LEFT */}
        <section className="space-y-4">
          {isGuest && (
            <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              {t('guestNotice')}
            </div>
          )}
          {pendingPromo && (
            <div className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {t('promoNotice', { code: pendingPromo })}{' '}
              <Link
                href={buildAuthUrl('login', lang, '/cart')}
                className="font-bold underline"
              >
                {t('promoLogin')}
              </Link>
            </div>
          )}
          {hasFieldErrors && (
            <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {t('errorSummary')}
            </div>
          )}

          <CheckoutForm
            lang={lang}
            brand={BRAND}
            formData={formData}
            onFieldChange={handleFieldChange}
            fieldErrors={fieldErrors}
            onFieldBlur={handleFieldBlur}
            addresses={user?.addresses || []}
            selectedAddressId={selectedAddressId}
            onAddressSelect={handleAddressSelect}
          />

          <PaymentMethods lang={lang} brand={BRAND} value={payment} onChange={setPayment} />
        </section>

        {/* RIGHT */}
        <aside
          className="
            self-start
            md:sticky md:top-24
            md:max-h-[calc(100vh-6rem)]
            md:overflow-auto
          "
        >
          <OrderSummary
            brand={BRAND}
            fmt={fmt}
            subtotal={subtotal}
            discount={discount}
            shipping={shipping}
            total={total}
            onCheckout={undefined}
            trustItems={['distributor', 'returns']}
            checkoutButton={
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full min-h-12 px-6 py-4 rounded-2xl text-white font-semibold text-lg ${isSubmitting ? "opacity-60 cursor-not-allowed" : ""}`}
                style={{ background: BRAND.primary }}
              >
                {isSubmitting || isCreatingOrder
                  ? t('button.processing')
                  : payment === "wallet"
                  ? t('button.walletPay')
                  : t('button.checkout')}
              </button>
            }
          />
        </aside>

        {/* Hidden submit button for mobile sticky CTA */}
        <button
          ref={submitBtnRef}
          type="submit"
          disabled={isSubmitting}
          className="hidden"
          aria-hidden="true"
        />
      </form>

      <MobileCheckoutButton
        lang={lang}
        brand={BRAND}
        total={total}
        isDisabled={isSubmitting}
        isSubmitting={isSubmitting}
        isCreatingOrder={isCreatingOrder}
        payment={payment}
        onClick={() => submitBtnRef.current?.click()}
        fmt={fmt}
      />

      <FloatingCart brand={BRAND} />
    </main>
  );
}
