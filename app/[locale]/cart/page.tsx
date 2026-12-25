'use client';

import { EGYPT_FREE_SHIPPING_THRESHOLD, egyptShippingFee } from "@/lib/offer-shipping";
import { useMemo, useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Language } from "@/types";
import posthog from "@/lib/posthog-client";
import { trackViewCart } from "@/lib/analytics";
import { useCartAnalyticsItems } from "@/hooks/useCartAnalyticsItems";
import { BRAND } from "@/content/brand";
import { useDir } from "@/hooks/useDir";
import { getFixedT } from "@/lib/i18n-helpers";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchCart,
  updateCartItem,
  removeFromCart,
  applyPromoCode,
  updateLocalCartItemQuantity,
  removeLocalCartItem,
} from "@/store/slices/cartsSlice";
import { localStorageManager } from "@/lib/localStorageManager";
import { useGuestProducts } from "@/hooks/useGuestProducts";
import {
  clearPendingPromo,
  normalizePromoCode,
  promoErrorKind,
  setPendingPromo,
} from "@/lib/pending-promo";
import { usePendingPromo } from "@/hooks/usePendingPromo";

import FloatingCart from "@/components/appchrome/FloatingCart";

import CartItem from "@/components/cart/CartItem";
import OrderSummary from "@/components/cart/OrderSummary";
import FreeShippingBar from "@/components/cart/FreeShippingBar";
import EmptyCart from "@/components/cart/EmptyCart";
import PromoCode from "@/components/cart/PromoCode";
import AppliedPromo from "@/components/cart/AppliedPromo";
import CartBoxes from "@/components/boxes/CartBoxes";
import { useCartBoxes } from "@/hooks/useCartBoxes";
import { boxTotals } from "@/lib/boxes";
import { intlLocaleFor } from '@/lib/locale-codes';
import { useAuthModal } from "@/hooks/useAuthModal";

export default function CartPage() {
  const openAuth = useAuthModal();
  const dispatch = useAppDispatch();
  const { cart, localItems, isLoading } = useAppSelector((state) => state.cart);
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const router = useRouter();

  const params = useParams();
  const locale = params?.locale as string | undefined;
  const lang: Language = (locale === 'en' || locale === 'ar') ? locale : 'ar';

  const t = getFixedT(lang, 'cart');
  useDir();

  // `null` until the shopper types; then their text wins over the saved code.
  const [promoDraft, setPromoDraft] = useState<string | null>(null);
  const [promoStatus, setPromoStatus] = useState<
    { tone: "error" | "success" | "info"; text: string } | null
  >(null);
  // A code picked up from a promoter link (?promo=CODE) or typed in as a guest.
  const pendingCode = usePendingPromo();
  const promo = promoDraft ?? pendingCode ?? "";
  const autoApplyTried = useRef(false);

  const { products: guestProducts, loading: guestLoading } = useGuestProducts(
    localItems,
    !isAuthenticated,
  );

  useEffect(() => {
    if (isAuthenticated) dispatch(fetchCart());
  }, [dispatch, isAuthenticated]);

  const analyticsItems = useCartAnalyticsItems({
    isGuest: !isAuthenticated,
    localItems,
    guestProducts,
    guestLoading,
    cart,
  });
  const viewCartTracked = useRef(false);
  useEffect(() => {
    if (viewCartTracked.current || !analyticsItems) return;
    viewCartTracked.current = true;
    trackViewCart(analyticsItems);
  }, [analyticsItems]);

  const items = useMemo(() => {
    if (isAuthenticated) {
      if (!cart?.items) return [];
      return cart.items.map((item) => ({
        id: item.id,
        name: { en: item.productNameEn, ar: item.productNameAr },
        price: item.quantity > 0 ? item.subtotal / item.quantity : item.productPrice,
        productId: item.productId,
        img: item.productImage,
        slugEn: item.productSlugEn,
        slugAr: item.productSlugAr,
        variant: "30ml",
        qty: item.quantity,
        stock: 10,
      }));
    }
    return localItems.flatMap((li) => {
      const p = guestProducts.find((prod) => prod.id === li.productId);
      if (!p) return [];
      return [{
        id: li.productId,
        name: { en: p.nameEn, ar: p.nameAr },
        price: p.finalPrice ?? p.price,
        productId: li.productId,
        img: p.image,
        slugEn: p.slugEn,
        slugAr: p.slugAr,
        variant: "30ml",
        qty: li.quantity,
        stock: p.stock ?? 10,
      }];
    });
  }, [isAuthenticated, cart, localItems, guestProducts]);

  const fmt = (n: number): string =>
    new Intl.NumberFormat(intlLocaleFor(lang === "ar"), {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }).format(n);

  const updateQty = (id: number, q: number): void => {
    if (isAuthenticated) {
      const item = items.find((it) => it.id === id);
      const newQty = Math.max(1, Math.min(q, item?.stock ?? 10));
      dispatch(updateCartItem({ itemId: id, quantity: newQty }));
    } else {
      const item = items.find((it) => it.id === id);
      if (!item) return;
      const newQty = Math.max(1, Math.min(q, item.stock));
      dispatch(updateLocalCartItemQuantity({ productId: id, quantity: newQty }));
      const updated = localStorageManager.getCartItems().map((ci) =>
        ci.productId === id ? { ...ci, quantity: newQty } : ci
      );
      localStorageManager.setCartItems(updated);
    }
  };

  const removeItem = (id: number): void => {
    if (isAuthenticated) {
      dispatch(removeFromCart(id));
    } else {
      dispatch(removeLocalCartItem(id));
      localStorageManager.setCartItems(
        localStorageManager.getCartItems().filter((ci) => ci.productId !== id)
      );
    }
  };

  const boxState = useCartBoxes();
  const boxes = boxTotals(boxState.lines.map((l) => l.box), isAuthenticated && !!cart?.promoCode);
  const hasBoxes = boxState.lines.length > 0 || boxState.unsynced.length > 0;

  // The totalPrice fallback includes wrapping, so it is only for a cart without boxes.
  const fallback = hasBoxes ? 0 : cart?.totalPrice || 0;
  const looseSubtotal = isAuthenticated
    ? (cart?.items?.reduce((sum, item) => sum + item.productPrice * item.quantity, 0) || fallback)
    : items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const itemsTotal = isAuthenticated
    ? (cart?.items?.reduce((sum, item) => sum + item.subtotal, 0) || fallback)
    : looseSubtotal;
  // Guests see sale prices as they are; signed in, sales show as a discount.
  const subtotal = looseSubtotal + boxes.products - (isAuthenticated ? 0 : boxes.saving);
  const discount = isAuthenticated
    ? Math.max(0, looseSubtotal - itemsTotal) + (cart?.discountAmount || 0) + boxes.saving
    : 0;
  // Wrapping does not count towards free shipping.
  const shipping = egyptShippingFee(subtotal - discount);
  const total = Math.max(0, subtotal - discount + shipping + boxes.packaging);

  const applyCode = async (rawCode: string): Promise<void> => {
    const code = normalizePromoCode(rawCode);
    if (!code) {
      setPromoStatus({ tone: "error", text: t("promo_invalid") });
      return;
    }

    // The server applies codes to the signed-in account's cart, so a guest cannot apply one
    // yet. Keep the code and say so, instead of sending them to the login page unannounced.
    if (!isAuthenticated) {
      setPendingPromo(code);
      setPromoStatus({ tone: "info", text: t("promo_needs_account", { code }) });
      posthog.capture("promo_code_saved_for_login", { promo_code: code, cart_total: subtotal });
      return;
    }

    setPromoStatus({ tone: "info", text: t("promo_applying", { code }) });
    try {
      await dispatch(applyPromoCode(code)).unwrap();
      clearPendingPromo();
      setPromoStatus({ tone: "success", text: t("promo_applied", { code }) });
      posthog.capture("promo_code_applied", { promo_code: code, cart_total: subtotal });
    } catch (error) {
      const kind = promoErrorKind(error instanceof Error ? error.message : String(error), lang);
      const text =
        kind.kind === "server" ? kind.text : kind.kind === "network" ? t("promo_error") : t("promo_invalid");
      setPromoStatus({ tone: "error", text });
      posthog.capture("promo_code_failed", {
        promo_code: code,
        reason: kind.kind,
        cart_total: subtotal,
      });
    }
  };

  const handleApplyPromo = async (): Promise<void> => {
    if (promo.trim()) await applyCode(promo);
  };

  // A saved code (promoter link, or typed as a guest) is applied once the shopper is signed in
  // and their guest items have been merged into the server cart.
  useEffect(() => {
    if (!isAuthenticated || !pendingCode || autoApplyTried.current) return;
    if (!cart || cart.items.length === 0) return;
    autoApplyTried.current = true;
    if ((cart.discountAmount ?? 0) > 0) {
      clearPendingPromo();
      return;
    }
    // Applying a code is a request to the server, so it belongs here: it runs once, when the
    // signed-in cart is ready. Its first state update only announces that it has started.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void applyCode(pendingCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, pendingCode, cart]);


  // A guest who arrived with a code is told why it is not applied yet, without waiting for a tap.
  const shownPromoStatus =
    promoStatus ??
    (!isAuthenticated && pendingCode
      ? { tone: "info" as const, text: t("promo_needs_account", { code: pendingCode }) }
      : null);

  const handleCheckout = () => {
    posthog.capture('checkout_started', {
      cart_total: total,
      item_count: items.length + boxState.lines.length,
    });
    router.push(`/${locale}/checkout`);
  };

  const showLoading = isLoading || guestLoading || boxState.loading;

  return (
    <div className="min-h-screen bg-white text-neutral-900">


      <main className="max-w-7xl mx-auto px-4 py-6">
        <h1 className="text-2xl md:text-3xl font-extrabold mb-4">
          {t('title')}
        </h1>

        {showLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neutral-900"></div>
          </div>
        ) : items.length === 0 && !hasBoxes ? (
          <EmptyCart brand={BRAND} />
        ) : (
          <>
            <FreeShippingBar brand={BRAND} subtotal={subtotal} target={EGYPT_FREE_SHIPPING_THRESHOLD} />

            <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_380px]">
              <section className="space-y-3">
                <CartBoxes lang={lang} state={boxState} />

                {items.map((it) => (
                  <CartItem
                    key={it.id}
                    lang={lang}
                    brand={BRAND}
                    item={it}
                    onQty={(q: number) => updateQty(it.id, q)}
                    onRemove={() => removeItem(it.id)}
                  />
                ))}

                <AppliedPromo
                  onRemoved={() => {
                    // Forget the saved code too, or it would be applied again by itself.
                    autoApplyTried.current = true;
                    clearPendingPromo();
                    setPromoDraft("");
                    setPromoStatus(null);
                  }}
                />

                <PromoCode
                  brand={BRAND}
                  value={promo}
                  onChange={setPromoDraft}
                  onApply={handleApplyPromo}
                  status={shownPromoStatus}
                >
                  {!isAuthenticated && pendingCode && (
                    <span className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openAuth({ view: "login" })}
                        className="inline-flex min-h-11 items-center rounded-xl px-4 font-semibold text-white"
                        style={{ background: BRAND.primary }}
                      >
                        {t("promo_login")}
                      </button>
                      <button
                        type="button"
                        onClick={() => openAuth({ view: "signup" })}
                        className="inline-flex min-h-11 items-center rounded-xl border px-4 font-semibold"
                        style={{ borderColor: BRAND.primary, color: BRAND.primary }}
                      >
                        {t("promo_signup")}
                      </button>
                    </span>
                  )}
                </PromoCode>
              </section>

              <aside className="self-start">
                <OrderSummary
                  brand={BRAND}
                  fmt={fmt}
                  subtotal={subtotal}
                  packaging={boxes.packaging}
                  discount={discount}
                  shipping={shipping}
                  total={total}
                  checkoutButton={null}
                  trustItems={boxState.lines.some((l) => l.card.shipsToRecipient) ? ['distributor', 'returns'] : ['distributor', 'cod', 'returns']}
                  onCheckout={handleCheckout}
                />
              </aside>
            </div>
          </>
        )}
      </main>

      <FloatingCart brand={BRAND} />

      {(items.length > 0 || hasBoxes) && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-neutral-200 md:hidden">
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
            <div className="flex-1">
              <div className="text-xs text-neutral-600">
                {t('total')}
              </div>
              <div className="font-extrabold">
                {fmt(total)}
              </div>
            </div>
            <button
              onClick={handleCheckout}
              className="px-5 py-3 rounded-2xl text-white font-semibold"
              style={{ background: BRAND.primary }}
            >
              {t('checkout')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
