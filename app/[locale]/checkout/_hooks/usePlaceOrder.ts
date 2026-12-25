import { logger } from '@/lib/logger';
import { useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { TFunction } from 'i18next';
import posthog from '@/lib/posthog-client';
import { resolveMerchantItemId, type PurchaseItem } from '@/lib/gtmPurchase';
import { ordersService, ApiException } from '@/lib/api';
import { localStorageManager } from '@/lib/localStorageManager';
import { normalizeEgyptianMobile } from '@/lib/phone';
import { GIFT_WHEEL_RESULT_KEY, withCodeUsed } from '@/lib/gift-wheel';
import { toAuthUser, trackPurchase, type TrackableOrder } from '@/lib/order-helpers';
import { useAppDispatch } from '@/store/hooks';
import { fetchCart, clearLocalCart } from '@/store/slices/cartsSlice';
import { createOrder } from '@/store/slices/ordersSlice';
import { setAuthData, fetchUserProfile } from '@/store/slices/authSlice';
import { guestBoxes } from '@/lib/guest-boxes';
import type { BoxLine } from '@/hooks/useCartBoxes';
import type { OrderBoxLine } from '@/types/api/box.types';
import type { OrderLineWithBox } from '@/components/boxes/OrderBoxes';
import { trackAddPaymentInfo, trackAddShippingInfo, type AnalyticsItem } from '@/lib/analytics';
import type { CartResponse, Order } from '@/types';
import type { CreateOrderApiRequest } from '@/types/models/order';
import type { AddressResponse } from '@/types/models/common';
import type { CheckoutFormData } from '../_components/CheckoutForm';
import type { PaymentMethod } from './useCheckoutForm';

export interface PlacedOrder {
  id?: string | number;
  total: number;
  mobile: string;
  boxes?: OrderBoxLine[];
  items?: OrderLineWithBox[];
  /** A box going to her address is paid by transfer, not on delivery. */
  toRecipient?: boolean;
}

interface GuestLine {
  productId: number;
  quantity: number;
  price: number;
  name: string;
}

interface UsePlaceOrderParams {
  lang: 'ar' | 'en';
  t: TFunction;
  isGuest: boolean;
  cart: CartResponse | null;
  guestLines: GuestLine[];
  /** The cart as analytics items; null until the product details have loaded. */
  analyticsItems: AnalyticsItem[] | null;
  pricing: { subtotal: number; discount: number; shipping: number; total: number; itemCount: number };
  payment: PaymentMethod;
  formData: CheckoutFormData;
  walletNumber: string;
  selectedAddressId: number | 'new' | null;
  selectedSavedAddress: AddressResponse | undefined;
  resolvedAddress: string;
  isUsingSavedAddress: boolean;
  /** Validates the form and shows the problems; returns whether it is valid. */
  validateAll: () => boolean;
  /** Shows a message to the shopper when the order cannot be placed. */
  onError: (message: string) => void;
  /** Spend the customer's points on this order (signed-in orders only). */
  usePoints?: boolean;
  /** Gift boxes in the cart. Signed-in orders take them from the server cart. */
  boxes: BoxLine[];
}

/** Places the order (guest, signed-in or wallet hand-off), tracks it and reports failures. */
export function usePlaceOrder({
  lang,
  t,
  isGuest,
  cart,
  guestLines,
  analyticsItems,
  pricing,
  payment,
  formData,
  walletNumber,
  selectedAddressId,
  selectedSavedAddress,
  resolvedAddress,
  isUsingSavedAddress,
  validateAll,
  onError,
  usePoints = false,
  boxes,
}: UsePlaceOrderParams) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { subtotal, discount, shipping, total, itemCount } = pricing;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);
  // Closes the gap between the tap and `isSubmitting` becoming true, so a double tap cannot
  // place two orders.
  const submittingRef = useRef(false);
  const shippingTrackedRef = useRef(false);

  const placeOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    if (!validateAll()) return;

    if (boxes.some((l) => !l.box?.available)) {
      onError(t('messages.boxUnavailable'));
      return;
    }
    const toRecipient = boxes.some((l) => l.card.shipsToRecipient);

    // The same lines are reported with the order if the API response has no items.
    const checkoutItems: PurchaseItem[] = analyticsItems ?? (isGuest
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
        })));
    if (!shippingTrackedRef.current) {
      shippingTrackedRef.current = true;
      trackAddShippingInfo(checkoutItems);
    }
    trackAddPaymentInfo(payment, checkoutItems);

    if (payment === "wallet" && !toRecipient) {
      const walletParams = new URLSearchParams({
        lang,
        total: total.toString(),
        orderRef: `SFS-${Date.now()}`,
        walletNumber: walletNumber,
      });
      router.push(`/${lang}/wallet-payment?${walletParams.toString()}`);
      return;
    }

    if (isGuest && guestLines.length === 0 && boxes.length === 0) {
      onError(t('messages.orderFailed'));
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
          paymentType: toRecipient ? "ONLINE" : "CASH_ON_DELIVERY",
          // Only what to make and what to write: the server prices everything.
          ...(boxes.length ? { boxes: boxes.map((l) => ({ boxId: l.box!.id, ...l.card })) } : {}),
          items: guestLines.map((l) => ({ product_id: l.productId, quantity: l.quantity })),
        });
        orderResult = result.order;

        // Empty the guest cart BEFORE signing in. AuthSyncInitializer copies a guest cart into
        // the account's server cart on sign-in, which would put the items just ordered back in.
        localStorageManager.clearCart();
        dispatch(clearLocalCart());
        guestBoxes.clear();

        if (result.user && result.token) {
          dispatch(setAuthData({ user: toAuthUser(result.user), token: result.token }));
        }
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
          paymentType: toRecipient ? "ONLINE" : paymentTypeMap[payment],
        };
        if (usePoints) orderData.usePoints = true;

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
      const { total: resolvedTotal } = trackPurchase({
        order: orderResult as TrackableOrder | undefined,
        fallbackTotal: total,
        fallbackShipping: shipping,
        fallbackItems: checkoutItems,
        customer: { name: formData.fullName, phone: mobile },
      });

      // Signed-in shoppers: refresh the (now empty) server cart. For a guest the sign-in above
      // makes AuthSyncInitializer load the cart and profile.
      if (!isGuest) {
        try {
          const updated = withCodeUsed(localStorage.getItem(GIFT_WHEEL_RESULT_KEY), cart?.promoCode);
          if (updated) localStorage.setItem(GIFT_WHEEL_RESULT_KEY, updated);
        } catch {
          /* private mode: nothing was saved to begin with */
        }
        await dispatch(fetchCart());
        // The points balance changed if points were spent.
        if (usePoints) dispatch(fetchUserProfile());
      }

      const placed = orderResult as unknown as Pick<PlacedOrder, 'boxes' | 'items'> | undefined;
      setPlacedOrder({ id: orderResult?.id, total: resolvedTotal, mobile, boxes: placed?.boxes, items: placed?.items, toRecipient });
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
      logger.error("Order creation failed:", error);
      const noAnswer = error instanceof ApiException && !error.statusCode;
      // What the server says about a box (date too early, sold out) is worth showing as it is.
      const boxProblem =
        error instanceof ApiException
          ? Object.entries(error.errors ?? {}).find(([key]) => key.startsWith('boxes') || key === 'paymentType')?.[1]?.[0]
          : undefined;
      onError(
        noAnswer
          ? t('messages.serverUnreachable')
          : boxProblem ?? t('messages.orderFailed'),
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return {
    placeOrder,
    isSubmitting,
    placedOrder,
  };
}
