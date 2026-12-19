import { COLLABORATE_PATH } from '@/lib/collaborate';
import { SOURCING_PATH } from '@/lib/trust';

type Bilingual = { ar: string; en: string };

export interface FooterLink {
  path: string;
  label: Bilingual;
  /** Only shown to signed-in shoppers. Still rendered (hidden) so the markup matches the server. */
  authOnly?: boolean;
}

export const FOOTER_ABOUT: Bilingual = {
  ar: 'نختار عناية قائمة على العلم لبيئة مصر مع توصيل سريع ونصيحة صادقة.',
  en: 'We curate science-backed skincare for Egypt with fast delivery and honest advice.',
};

export const FOOTER_RIGHTS: Bilingual = {
  ar: 'جميع الحقوق محفوظة.',
  en: 'All rights reserved.',
};

export const QUICK_LINKS_TITLE: Bilingual = { ar: 'روابط سريعة', en: 'Quick links' };
export const HELP_LINKS_TITLE: Bilingual = { ar: 'المساعدة والحساب', en: 'Help & Account' };

export const QUICK_LINKS: FooterLink[] = [
  { path: '/catalog', label: { ar: 'المنتجات', en: 'Products' } },
  { path: '/brands', label: { ar: 'العلامات التجارية', en: 'Brands' } },
  { path: '/ingredients', label: { ar: 'المكونات الفعالة', en: 'Ingredients' } },
  { path: '/concerns', label: { ar: 'مشاكل البشرة', en: 'Skin Concerns' } },
  { path: '/routines', label: { ar: 'الروتينات', en: 'Routines' } },
  { path: '/blog', label: { ar: 'المدونة', en: 'Blog' } },
  { path: '/quize', label: { ar: 'اختبار البشرة', en: 'Skin Quiz' }, authOnly: true },
  { path: '/about', label: { ar: 'من نحن', en: 'About Us' } },
  { path: SOURCING_PATH, label: { ar: 'كيف نختار مورّدينا', en: 'How we choose our suppliers' } },
  { path: COLLABORATE_PATH, label: { ar: 'برنامج التعاون', en: 'Collaborate with us' } },
  { path: '/contact', label: { ar: 'تواصل معنا', en: 'Contact Us' } },
];

export const HELP_LINKS: FooterLink[] = [
  { path: '/account', label: { ar: 'حسابي', en: 'My Account' }, authOnly: true },
  { path: '/orders', label: { ar: 'طلباتي', en: 'My Orders' }, authOnly: true },
  { path: '/cart', label: { ar: 'سلة التسوق', en: 'Shopping Cart' }, authOnly: true },
  { path: '/checkout', label: { ar: 'الدفع', en: 'Checkout' }, authOnly: true },
  { path: '/refund-policy', label: { ar: 'سياسة الإرجاع', en: 'Refund Policy' } },
  { path: '/shipping-policy', label: { ar: 'سياسة الشحن', en: 'Shipping Policy' } },
  { path: '/privacy-policy', label: { ar: 'سياسة الخصوصية', en: 'Privacy Policy' } },
];
