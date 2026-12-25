'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useParams } from 'next/navigation';
import { BRAND } from '@/content/brand';
import { useDir } from '@/hooks/useDir';
import { getFixedT } from '@/lib/i18n-helpers';
import { formatEgp } from '@/lib/format-price';
import { useGuestProducts } from '@/hooks/useGuestProducts';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchCart } from '@/store/slices/cartsSlice';
import { fetchUserProfile } from '@/store/slices/authSlice';
import { clearPendingPromo } from '@/lib/pending-promo';
import { usePendingPromo } from '@/hooks/usePendingPromo';
import { settingsService, type SiteSettings } from '@/lib/api/services/settings.service';
import { pointsService, type PointsSummary } from '@/lib/api';
import FloatingCart from '@/components/appchrome/FloatingCart';
import EmptyCart from '@/components/cart/EmptyCart';
import OrderSummary from '@/components/cart/OrderSummary';
import AppliedPromo from '@/components/cart/AppliedPromo';
import CartBoxes from '@/components/boxes/CartBoxes';
import { useCartBoxes } from '@/hooks/useCartBoxes';
import ErrorToast from '@/components/notifications/ErrorToast';
import PaymentMethods from './_components/PaymentMethods';
import PointsRedeem from './_components/PointsRedeem';
import CheckoutForm from './_components/CheckoutForm';
import MobileCheckoutButton from './_components/MobileCheckoutButton';
import OrderPlacedConfirmation from './_components/OrderPlacedConfirmation';
import { useCheckoutPricing } from './_hooks/useCheckoutPricing';
import { useCheckoutForm } from './_hooks/useCheckoutForm';
import { usePlaceOrder } from './_hooks/usePlaceOrder';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useCartAnalyticsItems } from '@/hooks/useCartAnalyticsItems';
import { trackBeginCheckout } from '@/lib/analytics';

export default function CheckoutQuickPage() {
  const openAuth = useAuthModal();
  const params = useParams();
  const locale = params?.locale as string | undefined;
  const lang = locale === 'en' || locale === 'ar' ? locale : 'ar';
  const t = getFixedT(lang, 'checkout');
  useDir();

  const dispatch = useAppDispatch();
  const { cart, localItems } = useAppSelector((state) => state.cart);
  const { isLoading: isCreatingOrder } = useAppSelector((state) => state.orders);
  const user = useAppSelector((state) => state.auth.user);
  const isGuest = !useAppSelector((state) => state.auth.isAuthenticated);

  // The guest cart lives in localStorage and is loaded into Redux by GuestDataInitializer after
  // mount, so wait one tick before deciding that a guest's cart is empty.
  const guestReady = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    // Only signed-in shoppers have a server cart. Asking for it as a guest returns 401.
    if (localStorage.getItem('auth_token')) {
      dispatch(fetchCart());
      dispatch(fetchUserProfile());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  useEffect(() => {
    settingsService.getSettings().then(setSiteSettings).catch(() => {});
  }, []);
  const walletNumber = siteSettings?.mobile || '—';

  const { products: guestProducts, loading: guestLoading } = useGuestProducts(localItems, isGuest);
  const boxState = useCartBoxes();
  const basePricing = useCheckoutPricing({ lang, isGuest, localItems, guestProducts, cart, boxes: boxState.lines.map((l) => l.box) });
  const hasBoxes = boxState.lines.length > 0;
  // A box sent to the recipient is paid in advance: the courier must not ask them for money.
  const toRecipient = boxState.lines.some((l) => l.card.shipsToRecipient);
  const boxText = getFixedT(lang, 'boxes');
  const analyticsItems = useCartAnalyticsItems({ isGuest, localItems, guestProducts, guestLoading, cart });
  const checkoutTracked = useRef(false);
  useEffect(() => {
    if (checkoutTracked.current || !analyticsItems) return;
    checkoutTracked.current = true;
    trackBeginCheckout(analyticsItems);
  }, [analyticsItems]);

  const fmt = (amount: number) => formatEgp(amount, lang);
  const fmtExact = (amount: number) => formatEgp(amount, lang, 2);

  // Loyalty points (signed-in only). The server works out how many points the cart allows,
  // so the discount shown here is the one the order will get.
  const [pointsSummary, setPointsSummary] = useState<PointsSummary | null>(null);
  const [usePoints, setUsePoints] = useState(false);
  const cartKey = `${cart?.cartId ?? ''}:${cart?.totalItems ?? 0}:${cart?.totalPrice ?? 0}:${cart?.discountAmount ?? 0}`;
  useEffect(() => {
    if (isGuest) return;
    pointsService.getSummary().then(setPointsSummary).catch(() => setPointsSummary(null));
  }, [isGuest, cartKey]);

  const [errorMessage, setErrorMessage] = useState('');
  const [showError, setShowError] = useState(false);
  const showFormError = (message: string) => {
    setErrorMessage(message);
    setShowError(true);
  };

  const form = useCheckoutForm({
    lang,
    user,
    isGuest,
    onInvalid: () => showFormError(t('errorSummary')),
  });

  const pointsApplied =
    usePoints && !isGuest && form.payment !== 'wallet' && !!pointsSummary?.cart.canRedeem;
  const pointsDiscount = pointsApplied ? pointsSummary!.cart.maxDiscount : 0;
  const pricing = {
    ...basePricing,
    total: Math.max(0, Math.round((basePricing.total - pointsDiscount) * 100) / 100),
  };

  const { placeOrder, isSubmitting, placedOrder } = usePlaceOrder({
    lang,
    t,
    isGuest,
    cart,
    guestLines: pricing.guestLines,
    analyticsItems,
    pricing,
    payment: form.payment,
    formData: form.formData,
    walletNumber,
    selectedAddressId: form.selectedAddressId,
    selectedSavedAddress: form.selectedSavedAddress,
    resolvedAddress: form.resolvedAddress,
    isUsingSavedAddress: form.isUsingSavedAddress,
    validateAll: form.validateAll,
    onError: showFormError,
    usePoints: pointsApplied,
    boxes: boxState.lines,
  });

  // Their address is not one of the buyer's saved ones, so ask for it.
  const { selectedAddressId, handleAddressSelect } = form;
  useEffect(() => {
    if (toRecipient && selectedAddressId !== null && selectedAddressId !== 'new') handleAddressSelect('new');
  }, [toRecipient, selectedAddressId, handleAddressSelect]);

  // The mobile bar's button submits the form through this hidden one.
  const submitBtnRef = useRef<HTMLButtonElement>(null);
  const savedPromo = usePendingPromo();
  const pendingPromo = isGuest ? savedPromo : null;

  if (placedOrder) {
    return <OrderPlacedConfirmation lang={lang} order={placedOrder} prepayDetails={boxState.meta?.prepayDetails} t={t} fmt={fmt} />;
  }

  if (isGuest && (!guestReady || guestLoading || boxState.loading)) {
    return (
      <main className="min-h-screen bg-white">
        <div className="flex justify-center items-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neutral-900" />
        </div>
      </main>
    );
  }

  // A signed-in shopper's cart is on the server, so it only counts as empty once it has loaded.
  // Not while an order is being sent: placing it empties the cart just before the confirmation.
  const isServerCartEmpty = !isGuest && !isSubmitting && cart !== null && !cart.items?.length && !hasBoxes;

  if (isServerCartEmpty || (isGuest && pricing.guestLines.length === 0 && !hasBoxes)) {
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
      {showError && <ErrorToast message={errorMessage} onClose={() => setShowError(false)} />}

      <form
        onSubmit={placeOrder}
        noValidate
        className="max-w-7xl mx-auto px-4 pt-6 pb-28 md:pb-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_420px]"
      >
        <section className="space-y-4">
          {/* It promises cash on delivery, which a box sent to the recipient does not allow. */}
          {isGuest && !toRecipient && (
            <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              {t('guestNotice')}
            </div>
          )}
          {pendingPromo && (
            <div className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {t('promoNotice', { code: pendingPromo })}{' '}
              <button type="button" onClick={() => openAuth({ view: 'login' })} className="font-bold underline">
                {t('promoLogin')}
              </button>{' '}
              <button type="button" onClick={clearPendingPromo} className="font-bold text-red-700 underline">
                {getFixedT(lang, 'cart')('promo_remove')}
              </button>
            </div>
          )}
          {form.hasFieldErrors && (
            <div role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {t('errorSummary')}
            </div>
          )}

          <CartBoxes lang={lang} state={boxState} />
          {toRecipient && <h2 className="font-extrabold text-brand-ink">{boxText('cart.herAddress')}</h2>}

          <CheckoutForm
            lang={lang}
            brand={BRAND}
            formData={form.formData}
            onFieldChange={form.handleFieldChange}
            fieldErrors={form.fieldErrors}
            onFieldBlur={form.handleFieldBlur}
            addresses={user?.addresses || []}
            selectedAddressId={form.selectedAddressId}
            onAddressSelect={form.handleAddressSelect}
          />

          {toRecipient ? (
            <section className="rounded-3xl border border-brand/40 bg-brand-mint p-4 text-brand-ink">
              <h2 className="text-lg font-bold">{boxText('cart.prepayTitle')}</h2>
              <p className="mt-1 text-sm">{boxText('cart.prepayText')}</p>
              <p dir="auto" className="mt-2 whitespace-pre-line font-bold">{boxState.meta?.prepayDetails}</p>
            </section>
          ) : (
            <PaymentMethods lang={lang} brand={BRAND} value={form.payment} onChange={form.setPayment} />
          )}

          {!isGuest && pointsSummary && (
            <PointsRedeem
              summary={pointsSummary}
              checked={usePoints}
              onChange={setUsePoints}
              disabled={form.payment === 'wallet'}
              t={t}
              fmt={fmtExact}
              brand={BRAND}
            />
          )}
        </section>

        <aside className="self-start md:sticky md:top-24 md:max-h-[calc(100vh-6rem)] md:overflow-auto">
          <div className="mb-3 empty:hidden">
            <AppliedPromo onRemoved={clearPendingPromo} />
          </div>
          <OrderSummary
            brand={BRAND}
            fmt={fmt}
            subtotal={pricing.subtotal}
            packaging={pricing.packaging}
            discount={pricing.discount}
            pointsDiscount={pointsDiscount}
            pointsDiscountLabel={t('points.summaryRow')}
            shipping={pricing.shipping}
            total={pricing.total}
            onCheckout={undefined}
            trustItems={['distributor', 'returns']}
            checkoutButton={
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full min-h-12 px-6 py-4 rounded-2xl text-white font-semibold text-lg ${isSubmitting ? 'opacity-60 cursor-not-allowed' : ''}`}
                style={{ background: BRAND.primary }}
              >
                {isSubmitting || isCreatingOrder
                  ? t('button.processing')
                  : form.payment === 'wallet'
                    ? t('button.walletPay')
                    : t('button.checkout')}
              </button>
            }
          />
        </aside>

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
        total={pricing.total}
        isDisabled={isSubmitting}
        isSubmitting={isSubmitting}
        isCreatingOrder={isCreatingOrder}
        payment={form.payment}
        onClick={() => submitBtnRef.current?.click()}
        fmt={fmt}
      />

      <FloatingCart brand={BRAND} />
    </main>
  );
}
