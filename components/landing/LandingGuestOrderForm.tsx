'use client';

import React from 'react';
import { Truck, ShieldCheck, Lock, Sparkles, Send } from 'lucide-react';
import { formatEgp } from '@/lib/format-price';
import { BundleSelector } from './BundleSelector';
import { OrderFormAlerts } from './order-form/OrderFormAlerts';
import { OrderFormField } from './order-form/OrderFormField';
import { OrderPriceSummary } from './order-form/OrderPriceSummary';
import { useLandingOrderForm } from './order-form/useLandingOrderForm';
import type { LandingBundle, LandingLang, LandingProductMeta } from './types';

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
  titleAr = 'اطلبي الآن والدفع عند الاستلام',
  titleEn = 'Order Now with Cash on Delivery',
  subtitleAr = 'املئي البيانات التالية وسنقوم بتوصيل طلبك حتى باب منزلك في تغليف سري ومحكم تماماً.',
  subtitleEn = 'Fill in your details below; our courier will deliver in 100% discreet packaging right to your door.',
}) => {
  const isAr = lang === 'ar';
  const form = useLandingOrderForm({ product, bundles, lang });
  const { values, fieldErrors, pricing } = form;

  return (
    <section className="py-14 bg-white" id="express-order-section">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-teal-50/60 via-white to-stone-50 p-6 sm:p-10 rounded-3xl border border-teal-200/80 shadow-md">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-100 text-teal-800 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              {isAr ? 'طلب سريع بدون تسجيل دخول' : 'Express Checkout — No Login Needed'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
              {isAr ? titleAr : titleEn}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-neutral-600">{isAr ? subtitleAr : subtitleEn}</p>
          </div>

          <form id={form.formId} onSubmit={form.handleSubmit} className="space-y-6" noValidate>
            {bundles && (
              <div>
                <label className="block text-xs sm:text-sm font-bold text-neutral-800 mb-3">
                  {isAr ? '١. اختاري العرض المناسب لكِ:' : '1. Choose Your Preferred Offer:'}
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
                  ? isAr
                    ? '٢. بيانات التواصل والتوصيل:'
                    : '2. Contact & Delivery Details:'
                  : isAr
                    ? 'بيانات التواصل والتوصيل:'
                    : 'Contact & Delivery Details:'}
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <OrderFormField
                  name="name"
                  label={isAr ? 'الاسم بالكامل *' : 'Full Name *'}
                  value={values.name}
                  onChange={(value) => form.setField('name', value)}
                  error={fieldErrors.name}
                  placeholder={isAr ? 'مثال: سارة محمد' : 'e.g. Sarah Mohamed'}
                  autoComplete="name"
                />
                <OrderFormField
                  name="phone"
                  type="tel"
                  phone
                  label={isAr ? 'رقم الهاتف (واتساب) *' : 'Phone Number (WhatsApp) *'}
                  value={values.phone}
                  onChange={(value) => form.setField('phone', value)}
                  error={fieldErrors.phone}
                  placeholder="01xxxxxxxxx"
                  autoComplete="tel"
                />
              </div>

              <OrderFormField
                name="address"
                label={
                  isAr ? 'عنوان التوصيل (المنطقة، الشارع، رقم المبنى) *' : 'Delivery Address *'
                }
                value={values.address}
                onChange={(value) => form.setField('address', value)}
                error={fieldErrors.address}
                placeholder={
                  isAr
                    ? 'مثال: القاهرة، المعادي، شارع النصر، عمارة 12'
                    : 'e.g. Cairo, Maadi, Street 9, Bldg 12'
                }
                autoComplete="street-address"
              />

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  {isAr ? 'ملاحظات للتوصيل (اختياري)' : 'Delivery Notes (Optional)'}
                </label>
                <input
                  type="text"
                  value={values.notes}
                  onChange={(e) => form.setField('notes', e.target.value)}
                  placeholder={
                    isAr ? 'مثال: التوصيل بعد الساعة 3 عصراً' : 'e.g. Please deliver after 3 PM'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-300 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 text-sm outline-none bg-white"
                />
              </div>
            </div>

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
                  ? isAr
                    ? 'جاري تأكيد طلبك...'
                    : 'Confirming your order...'
                  : isAr
                    ? 'تأكيد الطلب (الدفع عند الاستلام)'
                    : 'Confirm Order (Cash on Delivery)'}
              </span>
            </button>

            <div className="flex items-center justify-center gap-6 text-xs text-neutral-500 pt-1 flex-wrap">
              <span className="inline-flex items-center gap-1">
                <Truck className="w-4 h-4 text-teal-600" />
                {isAr ? 'توصيل خلال 3 إلى 7 أيام' : 'Delivery in 3–7 Days'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="w-4 h-4 text-teal-600" />
                {isAr ? 'تغليف سري محكم' : '100% Discreet Package'}
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                {isAr ? 'إرجاع خلال 14 يومًا' : '14-Day Returns'}
              </span>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default LandingGuestOrderForm;
