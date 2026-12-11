'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { setAuthData, fetchUserProfile } from '@/store/slices/authSlice';
import { fetchCart } from '@/store/slices/cartsSlice';
import { ordersService, ApiException } from '@/lib/api';
import posthog from '@/lib/posthog-client';
import {
  addToCart as fbAddToCart,
  initiateCheckout as fbInitiateCheckout,
} from '@/lib/fbpixel';
import { pushAddToCart, resolveMerchantItemId } from '@/lib/gtmPurchase';
import { trackTikTokProduct, trackTikTokItems } from '@/lib/tiktok-pixel';
import { normalizeEgyptianMobile } from '@/lib/phone';
import { getOrderErrorMessage, toAuthUser, trackPurchase, type TrackableOrder } from '@/lib/order-helpers';
import { calculateShipping, type LandingBundle, type LandingLang, type LandingProductMeta } from '../types';
import { LANDING_ORDER_FORM_ID, useOrderSectionInView } from '../useOrderSectionInView';
import { validateOrderFields, type OrderFieldErrors } from './validateOrderFields';
import { showOrderConfirmation } from './showOrderConfirmation';
import { getFixedT } from '@/lib/i18n-helpers';

/** Analytics `source` property shared by every event this form sends. */
const FORM_SOURCE = 'landing_express_form';

type BundleKey = 1 | 2 | 3;
type TextField = 'name' | 'phone' | 'address' | 'notes';

interface UseLandingOrderFormParams {
  product: LandingProductMeta;
  bundles?: Record<BundleKey, LandingBundle>;
  lang: LandingLang;
}

/** State, validation, analytics and submission of the express cash-on-delivery order form. */
export function useLandingOrderForm({ product, bundles, lang }: UseLandingOrderFormParams) {
  const t = getFixedT(lang, 'landingShared');
  const dispatch = useAppDispatch();

  const [selectedBundle, setSelectedBundle] = useState<BundleKey>(1);
  const [values, setValues] = useState<Record<TextField, string>>({
    name: '',
    phone: '',
    address: '',
    notes: '',
  });
  const [fieldErrors, setFieldErrors] = useState<OrderFieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Why the last attempt failed on the server side. Shown inline next to the submit button.
  const [submitError, setSubmitError] = useState<string | null>(null);

  // State is async, so a second tap (or the sticky bar's submit button) could slip in before
  // `isSubmitting` is true. A ref closes that gap and prevents duplicate orders.
  const isSubmittingRef = useRef(false);
  const alertRef = useRef<HTMLDivElement>(null);
  const startedFieldsRef = useRef<Set<string>>(new Set());
  const viewedRef = useRef(false);

  // ── Funnel analytics (never sends what the shopper typed, only which field) ──────────
  const formInView = useOrderSectionInView();
  useEffect(() => {
    if (formInView && !viewedRef.current) {
      viewedRef.current = true;
      posthog.capture('landing_form_viewed', { product_id: product.id, source: FORM_SOURCE });
    }
  }, [formInView, product.id]);

  const markStarted = (field: keyof OrderFieldErrors) => {
    if (startedFieldsRef.current.has(field)) return;
    startedFieldsRef.current.add(field);
    posthog.capture('landing_form_field_started', { field, product_id: product.id, source: FORM_SOURCE });
  };

  // After a server-side failure the shopper is usually looking at the sticky bar or the
  // button, not at the top of the form, so bring the message into view.
  useEffect(() => {
    if (submitError) alertRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [submitError]);

  // ── Pricing ────────────────────────────────────────────────────────────────
  const currentBundle = bundles ? bundles[selectedBundle] : null;
  const units = currentBundle ? currentBundle.units : 1;
  const subtotal = currentBundle ? currentBundle.price : product.price;
  const originalPrice = currentBundle ? currentBundle.originalPrice : product.originalPrice;
  const shipping = currentBundle ? currentBundle.shipping : calculateShipping(subtotal);
  const totalPrice = subtotal + Math.max(shipping, 0);
  const unitPrice = units > 0 ? subtotal / units : product.price;

  const setField = (field: TextField, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (field === 'notes') return;
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    markStarted(field);
  };

  const trackOrderAttempt = () => {
    posthog.capture('product_added_to_cart', {
      product_id: product.id,
      product_name_en: product.nameEn,
      product_name_ar: product.nameAr,
      price: subtotal,
      quantity: units,
      source: FORM_SOURCE,
    });
    fbAddToCart(
      { id: product.id, nameEn: product.nameEn, nameAr: product.nameAr, price: subtotal },
      units,
    );
    pushAddToCart(
      {
        id: product.id,
        sku: product.sku,
        nameEn: product.nameEn,
        nameAr: product.nameAr,
        brand: product.brand,
        price: unitPrice,
      },
      units,
    );
    trackTikTokProduct(
      'AddToCart',
      { id: product.id, nameAr: product.nameAr, nameEn: product.nameEn, price: unitPrice },
      units,
    );
    posthog.capture('checkout_started', {
      product_id: product.id,
      cart_total: totalPrice,
      item_count: units,
      source: FORM_SOURCE,
    });
    fbInitiateCheckout(totalPrice, units);
    trackTikTokItems(
      'InitiateCheckout',
      [{ id: product.id, nameAr: product.nameAr, nameEn: product.nameEn, price: unitPrice, quantity: units }],
      totalPrice,
    );
  };

  const resetForm = () => {
    setValues({ name: '', phone: '', address: '', notes: '' });
    setSelectedBundle(1);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;

    const errors = validateOrderFields(values, lang);
    const errorFields = Object.keys(errors) as (keyof OrderFieldErrors)[];
    if (errorFields.length > 0) {
      setFieldErrors(errors);
      setSubmitError(null);
      posthog.capture('landing_form_validation_failed', {
        fields: errorFields,
        product_id: product.id,
        source: FORM_SOURCE,
      });
      document.getElementById(`lg-field-${errorFields[0]}`)?.focus();
      return;
    }
    setFieldErrors({});
    setSubmitError(null);
    isSubmittingRef.current = true;
    setIsSubmitting(true);

    // Local 01XXXXXXXXX form, whatever the shopper typed (Arabic digits, +20, spaces).
    const mobile = normalizeEgyptianMobile(values.phone);
    const customerName = values.name.trim();

    try {
      trackOrderAttempt();

      const result = await ordersService.guestOrder({
        customerName,
        customerMobile: mobile,
        customerAddress: values.address.trim(),
        deliveryNotes: values.notes.trim() || undefined,
        paymentType: 'CASH_ON_DELIVERY',
        items: [{ product_id: product.id, quantity: units }],
      });

      // The guest order creates a session: sign the shopper in and load their cart and profile.
      dispatch(setAuthData({ user: toAuthUser(result.user), token: result.token }));
      dispatch(fetchCart());
      dispatch(fetchUserProfile());

      posthog.capture('order_placed', {
        product_id: product.id,
        order_id: result.order?.id,
        cart_total: totalPrice,
        item_count: units,
        source: FORM_SOURCE,
      });

      trackPurchase({
        order: result.order as TrackableOrder | undefined,
        fallbackTotal: totalPrice,
        fallbackShipping: Math.max(shipping, 0),
        fallbackItems: [
          {
            item_id: resolveMerchantItemId(product.id, product.sku),
            item_name: product.nameEn || product.nameAr,
            item_brand: product.brand ?? '',
            price: unitPrice,
            quantity: units,
          },
        ],
      });

      void showOrderConfirmation({
        lang,
        product,
        customerName,
        mobile,
        units,
        subtotal,
        shipping,
        total: totalPrice,
      });
      resetForm();
    } catch (err) {
      const message = getOrderErrorMessage(err, {
        offline: t('useLandingOrderForm.offline'),
        fallback: t('useLandingOrderForm.fallback'),
      });

      // Without this a failed order would be invisible to analytics.
      posthog.capture('order_placement_failed', {
        product_id: product.id,
        cart_total: totalPrice,
        item_count: units,
        status_code: err instanceof ApiException ? err.statusCode : undefined,
        reason: message.slice(0, 200),
        source: FORM_SOURCE,
      });

      // Shown inline above the button (as plain text) instead of in a popup, so it stays
      // on screen while the shopper fixes the problem.
      setSubmitError(message);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return {
    formId: LANDING_ORDER_FORM_ID,
    values,
    setField,
    fieldErrors,
    hasFieldErrors: Object.values(fieldErrors).some(Boolean),
    submitError,
    alertRef,
    isSubmitting,
    handleSubmit,
    selectedBundle,
    setSelectedBundle,
    pricing: { subtotal, originalPrice, shipping, totalPrice },
  };
}
