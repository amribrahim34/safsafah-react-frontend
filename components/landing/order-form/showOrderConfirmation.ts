import { escapeHtml } from '@/lib/escape-html';
import { formatEgp } from '@/lib/format-price';
import type { LandingLang, LandingProductMeta } from '../types';
import { getFixedT } from '@/lib/i18n-helpers';

interface OrderConfirmation {
  lang: LandingLang;
  product: LandingProductMeta;
  customerName: string;
  mobile: string;
  units: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}

/** The "order confirmed" dialog. SweetAlert is loaded only when an order is actually placed. */
export async function showOrderConfirmation(order: OrderConfirmation) {
  const { lang, product, units, subtotal, discount, shipping, total } = order;
  const isAr = lang === 'ar';
  const t = getFixedT(lang, 'landingShared');
  const money = (value: number) => formatEgp(value, lang);
  const { default: Swal } = await import('sweetalert2');

  Swal.fire({
    icon: 'success',
    title: t('showOrderConfirmation.orderConfirmedSuccessfully'),
    html: `
      <div style="font-size:14px;text-align:${isAr ? 'right' : 'left'};line-height:1.8;">
        <p><strong>${t('showOrderConfirmation.name')}</strong> ${escapeHtml(order.customerName)}</p>
        <p><strong>${t('showOrderConfirmation.phone')}</strong> ${escapeHtml(order.mobile)}</p>
        <p><strong>${t('showOrderConfirmation.product')}</strong> ${escapeHtml(isAr ? product.nameAr : product.nameEn)}</p>
        <p><strong>${t('showOrderConfirmation.qty')}</strong> ${units} ${escapeHtml(isAr ? product.unitLabelAr : product.unitLabelEn)}</p>
        <p><strong>${t('showOrderConfirmation.productPrice')}</strong> ${money(subtotal)}</p>
        ${discount > 0 ? `<p><strong>${t('orderPromo.discount')}</strong> ${money(discount)}</p>` : ''}
        <p><strong>${t('showOrderConfirmation.shipping')}</strong> ${shipping === 0 ? (t('showOrderConfirmation.free')) : money(shipping)}</p>
        <p><strong>${t('showOrderConfirmation.codTotal')}</strong> ${money(total)}</p>
        <hr style="margin:10px 0;border:none;border-top:1px solid #e5e5e5;" />
        <p style="color:#047857;font-weight:bold;">
          ${
            t('showOrderConfirmation.ourTeamWillContactYou')
          }
        </p>
      </div>
    `,
    confirmButtonText: t('showOrderConfirmation.confirmButtonText'),
    confirmButtonColor: '#237971',
  });
}
