'use client';

import React from 'react';
import { Truck, ShieldCheck, Lock, Sparkles, Send } from 'lucide-react';
import { formatEgp } from '@/lib/format-price';
import { BundleSelector } from './BundleSelector';
import { OrderFormAlerts } from './order-form/OrderFormAlerts';
import { OrderFormField } from './order-form/OrderFormField';
import { OrderPriceSummary } from './order-form/OrderPriceSummary';
import { OrderPromoField } from './order-form/OrderPromoField';
import { useLandingOrderForm } from './order-form/useLandingOrderForm';
import { pick } from './pick';
import type { Bilingual, LandingBundle, LandingLang, LandingProductMeta } from './types';
import { getFixedT } from '@/lib/i18n-helpers';

export interface LandingGuestOrderFormProps {
  /** Product metadata used for the API call and confirmation copy */
  product: LandingProductMeta;
  /** Optional bundle definitions — if omitted, orders a single product unit directly */
  bundles?: Record<1 | 2 | 3, LandingBundle>;
  lang: LandingLang;
  /** Section heading (localised outside) */
  titleAr?: string;
  titleEn?: string;
  subtitleAr?: string;
  subtitleEn?: string;
  /** Replaces the "discreet package" promise for products that do not need discretion. */
  packaging?: Bilingual;
}

/**
 * Reusable express Cash-on-Delivery guest order form for landing pages.
 *
 * ```tsx
 * <LandingGuestOrderForm product={meta} lang="ar" />
 * ```
 */
export const LandingGuestOrderForm: React.FC<LandingGuestOrderFormProps> = ({
  product,
  bundles,
  lang,
  packaging,
  titleAr = 'اطلبي الآن والدفع عند الاستلام',
  titleEn = 'Order Now with Cash on Delivery',
  subtitleAr = 'املئي البيانات التالية وسنقوم بتوصيل طلبك حتى باب منزلك في تغليف سري ومحكم تماماً.',
  subtitleEn = 'Fill in your details below; our courier will deliver in 100% discreet packaging right to your door.',
}) => {
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'landingShared');
  const form = useLandingOrderForm({ product, bundles, lang });
  const { values, fieldErrors, pricing } = form;

  return (
    <section className="py-14 bg-white" id="express-order-section">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-teal-50/60 via-white to-stone-50 p-6 sm:p-10 rounded-3xl border border-teal-200/80 shadow-md">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-100 text-teal-800 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              {t('landingGuestOrderForm.expressCheckoutNoLoginNeeded')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
              {isAr ? titleAr : titleEn}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-neutral-600">{isAr ? subtitleAr : subtitleEn}</p>
          </div>

          <form id={form.formId} onSubmit={form.handleSubmit} onFocus={form.handleFormFocus} className="space-y-6" noValidate>
            {bundles && (
              <div>
                <label className="block text-xs sm:text-sm font-bold text-neutral-800 mb-3">
                  {t('landingGuestOrderForm.stepChooseOffer')}
                </label>
                <BundleSelector
                  bundles={bundles}
                  selected={form.selectedBundle}
                  onChange={form.setSelectedBundle}
                  lang={lang}
                  priceFmt={(value) => formatEgp(value, lang)}
                />
              </div>
            )}

            <div className="space-y-4 pt-1">
              <label className="block text-xs sm:text-sm font-bold text-neutral-800">
                {bundles
                  ? t('landingGuestOrderForm.stepContactDelivery')
                  : t('landingGuestOrderForm.contactDeliveryDetails')}
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <OrderFormField
                  name="name"
                  label={t('landingGuestOrderForm.fullName')}
                  value={values.name}
                  onChange={(value) => form.setField('name', value)}
                  onBlur={() => form.validateField('name')}
                  error={fieldErrors.name}
                  placeholder={t('landingGuestOrderForm.eGSarahMohamed')}
                  autoComplete="name"
                />
                <OrderFormField
                  name="phone"
                  type="tel"
                  phone
                  label={t('landingGuestOrderForm.phoneNumberWhatsapp')}
                  value={values.phone}
                  onChange={(value) => form.setField('phone', value)}
                  onBlur={() => form.validateField('phone')}
                  error={fieldErrors.phone}
                  placeholder="01xxxxxxxxx"
                  autoComplete="tel"
                />
              </div>

              <OrderFormField
                name="address"
                label={
                  t('landingGuestOrderForm.deliveryAddress')
                }
                value={values.address}
                onChange={(value) => form.setField('address', value)}
                  onBlur={() => form.validateField('address')}
                error={fieldErrors.address}
                placeholder={
                  t('landingGuestOrderForm.eGCairoMaadiStreet')
                }
                autoComplete="street-address"
              />

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  {t('landingGuestOrderForm.deliveryNotesOptional')}
                </label>
                <input
                  type="text"
                  value={values.notes}
                  onChange={(e) => form.setField('notes', e.target.value)}
                  placeholder={
                    t('landingGuestOrderForm.eGPleaseDeliverAfter')
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 text-sm outline-none bg-white"
                />
              </div>
            </div>

            <OrderPromoField promo={form.promo} lang={lang} />

            <OrderPriceSummary product={product} lang={lang} {...pricing} />

            <OrderFormAlerts
              lang={lang}
              hasFieldErrors={form.hasFieldErrors}
              submitError={form.submitError}
              alertRef={form.alertRef}
            />

            <button
              type="submit"
              disabled={form.isSubmitting}
              className="w-full py-4 px-6 rounded-2xl font-extrabold text-base sm:text-lg text-white bg-teal-700 hover:bg-teal-800 active:scale-[0.99] shadow-lg shadow-teal-700/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
              <span>
                {form.isSubmitting
                  ? t('landingGuestOrderForm.confirmingYourOrder')
                  : t('landingGuestOrderForm.confirmOrderCashOnDelivery')}
              </span>
            </button>

            <div className="flex items-center justify-center gap-6 text-xs text-neutral-500 pt-1 flex-wrap">
              <span className="inline-flex items-center gap-1">
                <Truck className="w-4 h-4 text-teal-600" />
                {t('landingGuestOrderForm.deliveryIn37Days')}
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="w-4 h-4 text-teal-600" />
                {packaging ? pick(lang, packaging) : t('landingGuestOrderForm.discreetPackage')}
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                {t('landingGuestOrderForm.fourteenDayReturns')}
              </span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default LandingGuestOrderForm;
