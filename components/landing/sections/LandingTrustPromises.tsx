import React from 'react';
import Link from 'next/link';
import { Banknote, BadgeCheck, RotateCcw, Truck, type LucideIcon } from 'lucide-react';
import { pick } from '../pick';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_COST, type Bilingual, type LandingLang } from '../types';
import { getLocalizedPath } from '@/lib/localized-path';
import { RETURN_WINDOW_DAYS } from '@/lib/return-policy';
import { TOTAL_DELIVERY_DAYS } from '@/lib/shipping-times';
import { SOURCING_PATH } from '@/lib/trust';

interface TrustItem {
  Icon: LucideIcon;
  title: Bilingual;
  body: Bilingual;
  link?: { href: string; label: Bilingual };
}

const TITLE: Bilingual = { ar: 'اشتري وانتي مطمّنة', en: 'Order with confidence' };

/**
 * Where the product comes from, what shipping costs, when it arrives, how you pay and how you
 * send it back. Every number comes from the same constants the order form and policy pages
 * use, so this section cannot promise something the checkout then contradicts.
 */
export function LandingTrustPromises({ lang }: { lang: LandingLang }) {
  const { min, max } = TOTAL_DELIVERY_DAYS;

  const promises: TrustItem[] = [
    {
      Icon: BadgeCheck,
      title: { ar: 'منتج أصلي 100%', en: '100% original products' },
      body: {
        ar: 'بنشتري كل براند من الوكيل الرسمي ليه في مصر، الشركة اللي البراند نفسه بيعلن عنها على موقعه.',
        en: 'We buy every brand from its official distributor in Egypt, the company the brand itself lists on its website.',
      },
      link: {
        href: getLocalizedPath(SOURCING_PATH, lang),
        label: { ar: 'إزاي بنختار الموردين', en: 'How we choose our suppliers' },
      },
    },
    {
      Icon: Truck,
      title: { ar: 'توصيل لكل محافظات مصر', en: 'Delivery to every governorate' },
      body: {
        ar: `التوصيل من ${min} لـ ${max} أيام. الشحن ${STANDARD_SHIPPING_COST} جنيه، ومجاني للطلبات من ${FREE_SHIPPING_THRESHOLD} جنيه.`,
        en: `Delivery in ${min} to ${max} days. Shipping is ${STANDARD_SHIPPING_COST} EGP, free on orders from ${FREE_SHIPPING_THRESHOLD} EGP.`,
      },
      link: {
        href: getLocalizedPath('/shipping-policy', lang),
        label: { ar: 'سياسة الشحن', en: 'Shipping policy' },
      },
    },
    {
      Icon: Banknote,
      title: { ar: 'الدفع عند الاستلام', en: 'Pay on delivery' },
      body: {
        ar: 'بتدفعي كاش للمندوب لما الطلب يوصلك. مفيش أي مبلغ بيتسحب أونلاين.',
        en: 'You pay the courier in cash when the order arrives. Nothing is charged online.',
      },
    },
    {
      Icon: RotateCcw,
      title: { ar: `استرجاع خلال ${RETURN_WINDOW_DAYS} يوم`, en: `${RETURN_WINDOW_DAYS}-day returns` },
      body: {
        ar: 'للمنتجات اللي لسه في عبوتها الأصلية المقفولة والمختومة.',
        en: 'For products still in their original sealed packaging.',
      },
      link: {
        href: getLocalizedPath('/refund-policy', lang),
        label: { ar: 'سياسة الاسترجاع', en: 'Return policy' },
      },
    },
  ];

  return (
    <section className="bg-stone-50 py-12 sm:py-16 border-y border-neutral-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-black text-teal-900 text-balance">{pick(lang, TITLE)}</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {promises.map(({ Icon, title, body, link }, i) => (
            <li
              key={title.en}
              className={`flex gap-3 rounded-2xl border p-4 sm:p-5 ${
                i === 0 ? 'bg-teal-50 border-teal-200 sm:col-span-2' : 'bg-white border-neutral-200'
              }`}
            >
              <Icon className="mt-0.5 h-6 w-6 shrink-0 text-teal-700" aria-hidden="true" />
              <div>
                <h3 className="text-base font-extrabold text-neutral-900">{pick(lang, title)}</h3>
                <p className="mt-1 text-sm leading-relaxed text-neutral-700">{pick(lang, body)}</p>
                {link && (
                  <Link
                    href={link.href}
                    className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-teal-800 underline underline-offset-4 hover:text-teal-900"
                  >
                    {pick(lang, link.label)}
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default LandingTrustPromises;
