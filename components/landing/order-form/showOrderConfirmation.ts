import { escapeHtml } from '@/lib/escape-html';
import { formatEgp } from '@/lib/format-price';
import type { LandingLang, LandingProductMeta } from '../types';

interface OrderConfirmation {
  lang: LandingLang;
  product: LandingProductMeta;
  customerName: string;
  mobile: string;
  units: number;
  subtotal: number;
  shipping: number;
  total: number;
}

/** The "order confirmed" dialog. SweetAlert is loaded only when an order is actually placed. */
export async function showOrderConfirmation(order: OrderConfirmation) {
  const { lang, product, units, subtotal, shipping, total } = order;
  const isAr = lang === 'ar';
  const money = (value: number) => formatEgp(value, lang);
  const { default: Swal } = await import('sweetalert2');

  Swal.fire({
    icon: 'success',
    title: isAr ? 'تم تأكيد طلبك بنجاح! 🎉' : 'Order Confirmed Successfully! 🎉',
    html: `
      <div style="font-size:14px;text-align:${isAr ? 'right' : 'left'};line-height:1.8;">
        <p><strong>${isAr ? 'الاسم:' : 'Name:'}</strong> ${escapeHtml(order.customerName)}</p>
        <p><strong>${isAr ? 'رقم الهاتف:' : 'Phone:'}</strong> ${escapeHtml(order.mobile)}</p>
        <p><strong>${isAr ? 'المنتج:' : 'Product:'}</strong> ${escapeHtml(isAr ? product.nameAr : product.nameEn)}</p>
        <p><strong>${isAr ? 'الكمية:' : 'Qty:'}</strong> ${units} ${escapeHtml(isAr ? product.unitLabelAr : product.unitLabelEn)}</p>
        <p><strong>${isAr ? 'سعر المنتج:' : 'Product Price:'}</strong> ${money(subtotal)}</p>
        <p><strong>${isAr ? 'الشحن:' : 'Shipping:'}</strong> ${shipping === 0 ? (isAr ? 'مجاني 🎉' : 'Free 🎉') : money(shipping)}</p>
        <p><strong>${isAr ? 'الإجمالي عند الاستلام:' : 'COD Total:'}</strong> ${money(total)}</p>
        <hr style="margin:10px 0;border:none;border-top:1px solid #e5e5e5;" />
        <p style="color:#047857;font-weight:bold;">
          ${
            isAr
              ? 'سيصلك اتصال من فريق خدمة عملاء صفصافة لتأكيد موعد التسليم.'
              : 'Our team will contact you shortly to confirm delivery.'
          }
        </p>
      </div>
    `,
    confirmButtonText: isAr ? 'تم، شكراً' : 'Great, Thank you',
    confirmButtonColor: '#237971',
  });
}
