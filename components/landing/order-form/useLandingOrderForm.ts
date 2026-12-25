'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { setAuthData, fetchUserProfile } from '@/store/slices/authSlice';
import { fetchCart } from '@/store/slices/cartsSlice';
import { ordersService, ApiException } from '@/lib/api';
import posthog from '@/lib/posthog-client';
import { trackAddShippingInfo, trackAddToCart, trackBeginCheckout, toAnalyticsItem } from '@/lib/analytics';
import { landingAnalyticsProduct } from '../landingAnalyticsProduct';
import { normalizeEgyptianMobile } from '@/lib/phone';
import { getOrderErrorMessage, toAuthUser, trackPurchase, type TrackableOrder } from '@/lib/order-helpers';
import { calculateShipping, type LandingBundle, type LandingLang, type LandingProductMeta } from '../types';
import { LANDING_ORDER_FORM_ID, useOrderSectionInView } from '../useOrderSectionInView';
import { useLandingPromo } from './useLandingPromo';
import { validateOrderFields, type OrderFieldErrors } from './validateOrderFields';
import { showOrderConfirmation } from './showOrderConfirmation';
import { getFixedT } from '@/lib/i18n-helpers';

/** Analytics `source` property shared by every event this form sends. */
const FORM_SOURCE = 'landing_express_form';

type BundleKey = 1 | 2 | 3;
type TextField = 'name' | 'phone' | 'address' | 'notes';

/** API field name -> form field, so a server-side rejection shows under the input it is about. */
const SERVER_FIELDS: Record<string, keyof OrderFieldErrors> = {
  customerName: 'name',
  customerMobile: 'phone',
  customerAddress: 'address',
};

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
  // The summary banner above the button only makes sense after an attempt to send.
  const [submitAttempted, setSubmitAttempted] = useState(false);
  // Why the last attempt failed on the server side. Shown inline next to the submit button.
  const [submitError, setSubmitError] = useState<string | null>(null);

  // State is async, so a second tap (or the sticky bar's submit button) could slip in before
  // `isSubmitting` is true. A ref closes that gap and prevents duplicate orders.
  const isSubmittingRef = useRef(false);
  const alertRef = useRef<HTMLDivElement>(null);
  const startedFieldsRef = useRef<Set<string>>(new Set());
  const viewedRef = useRef(false);
  // The data layer's funnel steps: each is sent once per order attempt.
  const sentStepsRef = useRef<Set<string>>(new Set());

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
  const listSubtotal = currentBundle ? currentBundle.price : product.price;
  const listShipping = currentBundle ? currentBundle.shipping : calculateShipping(listSubtotal);
  const promo = useLandingPromo(product.id, units, lang);
  // With a code, the server's figures replace the page's: it is what will be charged.
  const subtotal = promo.quote?.subtotal ?? listSubtotal;
  const shipping = promo.quote?.shipping ?? listShipping;
  const discount = promo.quote?.discount ?? 0;
  const originalPrice = promo.quote ? subtotal : currentBundle ? currentBundle.originalPrice : product.originalPrice;
  const totalPrice = promo.quote?.total ?? subtotal + Math.max(shipping, 0);
  const unitPrice = units > 0 ? listSubtotal / units : product.price;

  const analyticsProduct = () => landingAnalyticsProduct({ ...product, price: unitPrice });

  const once = (step: 'begin_checkout' | 'add_to_cart' | 'add_shipping_info', send: () => void) => {
    if (sentStepsRef.current.has(step)) return;
    sentStepsRef.current.add(step);
    send();
  };

  const trackFormStart = () =>
    once('begin_checkout', () => trackBeginCheckout([toAnalyticsItem(analyticsProduct(), units)]));

  /** Typing (or autofill) starts checkout. Focusing a field or choosing a bundle does not. */
  const handleFormInput = (e: FormEvent<HTMLFormElement>) => {
    const field: EventTarget = e.target;
    const isChoice = field instanceof HTMLInputElement && (field.type === 'radio' || field.type === 'checkbox');
    if (!isChoice) trackFormStart();
  };

  const setField = (field: TextField, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (field === 'notes') return;
    // A field already marked wrong is rechecked as the shopper types, so it clears once it is right.
    setFieldErrors((prev) =>
      prev[field] ? { ...prev, [field]: validateOrderFields({ ...values, [field]: value }, lang)[field] } : prev,
    );
    markStarted(field);
  };

  /** Checks one field when the shopper leaves it. */
  const validateField = (field: keyof OrderFieldErrors) => {
    const error = validateOrderFields(values, lang)[field];
    setFieldErrors((prev) => ({ ...prev, [field]: error }));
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
    trackFormStart();
    once('add_to_cart', () => trackAddToCart(analyticsProduct(), units));
    once('add_shipping_info', () => trackAddShippingInfo([toAnalyticsItem(analyticsProduct(), units)]));
    posthog.capture('checkout_started', {
      product_id: product.id,
      cart_total: totalPrice,
      item_count: units,
      source: FORM_SOURCE,
    });
  };

  const resetForm = () => {
    setValues({ name: '', phone: '', address: '', notes: '' });
    setSelectedBundle(1);
    setSubmitAttempted(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current) return;
    setSubmitAttempted(true);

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
    const promoCode = promo.codeToSend;

    try {
      trackOrderAttempt();

      const result = await ordersService.guestOrder({
        customerName,
        customerMobile: mobile,
        customerAddress: values.address.trim(),
        deliveryNotes: values.notes.trim() || undefined,
        paymentType: 'CASH_ON_DELIVERY',
        items: [{ product_id: product.id, quantity: units }],
        promoCode,
      });

      // With a code, confirm what the server actually charged, not what the page last showed.
      const placed = result.order as { subtotal?: unknown; discount?: unknown; shipping?: unknown; total?: unknown } | undefined;
      const charged = promoCode && placed?.total !== undefined
        ? { subtotal: Number(placed.subtotal), discount: Number(placed.discount), shipping: Number(placed.shipping), total: Number(placed.total) }
        : { subtotal, discount, shipping, total: totalPrice };

      // A new customer is signed in by the order: load their cart and profile. A mobile that
      // already has an account gets no session, so there is nothing to load.
      if (result.user && result.token) {
        dispatch(setAuthData({ user: toAuthUser(result.user), token: result.token }));
        dispatch(fetchCart());
        dispatch(fetchUserProfile());
      }

      posthog.capture('order_placed', {
        product_id: product.id,
        order_id: result.order?.id,
        cart_total: charged.total,
        item_count: units,
        promo_code: promoCode,
        source: FORM_SOURCE,
      });

      trackPurchase({
        order: result.order as TrackableOrder | undefined,
        fallbackTotal: charged.total,
        fallbackShipping: Math.max(charged.shipping, 0),
        fallbackItems: [toAnalyticsItem(analyticsProduct(), units)],
        customer: { name: customerName, phone: mobile },
      });
      // A second order from this page is a new funnel.
      sentStepsRef.current.clear();

      void showOrderConfirmation({
        lang,
        product,
        customerName,
        mobile,
        units,
        ...charged,
      });
      resetForm();
      promo.reset();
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

      const rejected = err instanceof ApiException ? Object.entries(err.errors ?? {}) : [];
      const codeError = rejected.find(([key]) => key === 'code')?.[1][0];
      if (codeError) {
        promo.reject(codeError);
        document.getElementById('lg-field-promo')?.focus();
      } else if (rejected.length > 0 && rejected.every(([key]) => key in SERVER_FIELDS)) {
        setFieldErrors(Object.fromEntries(rejected.map(([key, messages]) => [SERVER_FIELDS[key], messages[0]])));
        document.getElementById(`lg-field-${SERVER_FIELDS[rejected[0][0]]}`)?.focus();
      } else {
        // Shown inline above the button (as plain text) instead of in a popup, so it stays
        // on screen while the shopper fixes the problem.
        setSubmitError(message);
      }
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return {
    formId: LANDING_ORDER_FORM_ID,
    values,
    setField,
    promo,
    validateField,
    fieldErrors,
    hasFieldErrors: submitAttempted && Object.values(fieldErrors).some(Boolean),
    submitError,
    alertRef,
    isSubmitting,
    handleSubmit,
    handleFormInput,
    selectedBundle,
    setSelectedBundle,
    pricing: { units, subtotal, originalPrice, shipping, discount, totalPrice },
  };
}
