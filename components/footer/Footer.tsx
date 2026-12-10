'use client';

import { useState, useEffect } from 'react';
import { Leaf, ShieldCheck, ChevronDown } from "lucide-react";
import { FaFacebook, FaInstagram, FaTiktok, FaWhatsapp } from "react-icons/fa6";
import Link from "next/link";
import Image from "next/image";
import logo from "../../assets/safsafah-logo1.png";
import { useLocale, getLocalizedPath } from "@/lib/locale-navigation";
import type { SiteSettings } from "@/lib/api/services/settings.service";
import { useAppSelector } from '@/store/hooks';
import { SOURCING_PATH } from '@/lib/trust';

interface FooterProps {
  brand: {
    primary: string;
    dark: string;
    light: string;
  };
  settings: SiteSettings;
}

interface FooterTranslations {
  about: string;
  quickLinks: string;
  helpAccount: string;
  myAccount: string;
  myOrders: string;
  shoppingCart: string;
  checkout: string;
  refundPolicy: string;
  shippingPolicy: string;
  skinQuiz: string;
  aboutUs: string;
  sourcing: string;
  contactUs: string;
  ecoPackaging: string;
  secureCheckout: string;
  rights: string;
}

interface FooterSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

/**
 * FooterSection - Collapsible section on mobile (expanded by default so links stay visible and crawlable), always open on desktop
 */
function FooterSection({ title, children, defaultOpen = true }: FooterSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div>
      {/* Mobile: Clickable header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between font-semibold text-neutral-900 py-2 sm:hidden"
        type="button"
        aria-expanded={isOpen}
      >
        <span>{title}</span>
        <ChevronDown 
          className={`w-5 h-5 text-neutral-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>
      
      {/* Desktop: Static header */}
      <div className="hidden sm:block font-semibold mb-4 text-neutral-900 uppercase text-xs tracking-widest">
        {title}
      </div>
      
      {/* Content - Collapsible on mobile, always visible on desktop */}
      <div className={`${isOpen ? 'block' : 'hidden'} sm:block`}>
        {children}
      </div>
      
      {/* Mobile divider */}
      <div className="h-px bg-neutral-200 mt-3 sm:hidden" />
    </div>
  );
}

export default function Footer({ brand, settings }: FooterProps) {
  const locale = useLocale();
  const isRTL = locale === "ar";
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const authState = mounted ? isAuthenticated : false;

  // Translation mapping
  const translations: Record<"ar" | "en", FooterTranslations> = {
    ar: {
      about: "نختار عناية قائمة على العلم لبيئة مصر مع توصيل سريع ونصيحة صادقة.",
      quickLinks: "روابط سريعة",
      helpAccount: "المساعدة والحساب",
      myAccount: "حسابي",
      myOrders: "طلباتي",
      shoppingCart: "سلة التسوق",
      checkout: "الدفع",
      refundPolicy: "سياسة الإرجاع",
      shippingPolicy: "سياسة الشحن",
      skinQuiz: "اختبار البشرة",
      aboutUs: "من نحن",
      sourcing: "كيف نختار مورّدينا",
      contactUs: "تواصل معنا",
      ecoPackaging: "تعبئة صديقة للبيئة",
      secureCheckout: "دفع آمن وبطاقات محلية",
      rights: "جميع الحقوق محفوظة.",
    },
    en: {
      about: "We curate science-backed skincare for Egypt with fast delivery and honest advice.",
      quickLinks: "Quick links",
      helpAccount: "Help & Account",
      myAccount: "My Account",
      myOrders: "My Orders",
      shoppingCart: "Shopping Cart",
      checkout: "Checkout",
      refundPolicy: "Refund Policy",
      shippingPolicy: "Shipping Policy",
      skinQuiz: "Skin Quiz",
      aboutUs: "About Us",
      sourcing: "How we choose our suppliers",
      contactUs: "Contact Us",
      ecoPackaging: "Eco-friendly packaging",
      secureCheckout: "Secure checkout & local cards",
      rights: "All rights reserved.",
    },
  };

  const t = translations[locale];

  return (
    <footer className="bg-neutral-100 border-t-4" style={{ borderTopColor: brand.primary }}>
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
        {/* Brand block */}
        <div>
          <div className="flex items-center gap-3">
            <Image src={logo} alt="SAFSAFAH" width={44} height={16} sizes="44px" className="w-11 h-11 rounded-2xl object-contain" />
            <div className="font-extrabold text-xl tracking-tight pb-0.5 border-b-2" style={{ borderColor: brand.primary }}>SAFSAFAH</div>
          </div>
          <p className="mt-4 text-neutral-600 text-sm leading-relaxed">{t.about}</p>
          {settings && (
            <div className="flex gap-1 mt-4">
              {settings.facebook && (
                <a href={settings.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:bg-neutral-200 rounded-full p-1.5 transition-colors">
                  <FaFacebook className="w-5 h-5" style={{ color: brand.primary }} />
                </a>
              )}
              {settings.instagram && (
                <a href={settings.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:bg-neutral-200 rounded-full p-1.5 transition-colors">
                  <FaInstagram className="w-5 h-5" style={{ color: brand.primary }} />
                </a>
              )}
              {settings.tiktok && (
                <a href={settings.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="hover:bg-neutral-200 rounded-full p-1.5 transition-colors">
                  <FaTiktok className="w-5 h-5" style={{ color: brand.primary }} />
                </a>
              )}
              {settings.whatsapp && (
                <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="hover:bg-neutral-200 rounded-full p-1.5 transition-colors">
                  <FaWhatsapp className="w-5 h-5" style={{ color: brand.primary }} />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Quick links - Collapsible on mobile */}
        <FooterSection title={t.quickLinks}>
          <ul className="space-y-2 text-sm">
            <li>
              <Link 
                href={getLocalizedPath('/catalog', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {isRTL ? "المنتجات" : "Products"}
              </Link>
            </li>
            <li>
              <Link 
                href={getLocalizedPath('/brands', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {isRTL ? "العلامات التجارية" : "Brands"}
              </Link>
            </li>
            <li>
              <Link 
                href={getLocalizedPath('/ingredients', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {isRTL ? "المكونات الفعالة" : "Ingredients"}
              </Link>
            </li>
            <li>
              <Link 
                href={getLocalizedPath('/concerns', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {isRTL ? "مشاكل البشرة" : "Skin Concerns"}
              </Link>
            </li>
            <li>
              <Link 
                href={getLocalizedPath('/blog', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {isRTL ? "المدونة" : "Blog"}
              </Link>
            </li>
            {/* <li>
              <Link 
                href={getLocalizedPath('/catalog?sort=bestsellers', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {isRTL ? "الأكثر مبيعًا" : "Bestsellers"}
              </Link>
            </li>
            <li>
              <Link 
                href={getLocalizedPath('/catalog', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {isRTL ? "الفئات" : "Categories"}
              </Link>
            </li> */}
            <li className={authState ? '' : '!hidden'}>
              <Link 
                href={getLocalizedPath('/quize', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {t.skinQuiz}
              </Link>
            </li>
            <li>
              <Link 
                href={getLocalizedPath('/about', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {t.aboutUs}
              </Link>
            </li>
            <li>
              <Link 
                href={getLocalizedPath(SOURCING_PATH, locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {t.sourcing}
              </Link>
            </li>
            <li>
              <Link 
                href={getLocalizedPath('/contact', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {t.contactUs}
              </Link>
            </li>
          </ul>
        </FooterSection>

        {/* Help & Account - Collapsible on mobile */}
        <FooterSection title={t.helpAccount}>
          <ul className="space-y-2 text-sm">
            <li className={authState ? '' : '!hidden'}>
              <Link 
                href={getLocalizedPath('/account', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {t.myAccount}
              </Link>
            </li>
            <li className={authState ? '' : '!hidden'}>
              <Link 
                href={getLocalizedPath('/orders', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {t.myOrders}
              </Link>
            </li>
            <li className={authState ? '' : '!hidden'}>
              <Link 
                href={getLocalizedPath('/cart', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {t.shoppingCart}
              </Link>
            </li>
            <li className={authState ? '' : '!hidden'}>
              <Link 
                href={getLocalizedPath('/checkout', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {t.checkout}
              </Link>
            </li>
            <li>
              <Link 
                href={getLocalizedPath('/refund-policy', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {t.refundPolicy}
              </Link>
            </li>
            <li>
              <Link 
                href={getLocalizedPath('/shipping-policy', locale)} 
                className="hover:underline transition-colors"
                style={{ color: brand.primary }}
              >
                {t.shippingPolicy}
              </Link>
            </li>
          </ul>
        </FooterSection>

        {/* Trust badges */}
        {/* <div className="flex flex-col gap-3">
          <div className="rounded-2xl bg-white border border-neutral-200 p-4 flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow">
            <Leaf className="w-5 h-5 flex-shrink-0" style={{ color: brand.primary }} />
            <div className="text-sm text-neutral-700">{t.ecoPackaging}</div>
          </div>
          <div className="rounded-2xl bg-white border border-neutral-200 p-4 flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow">
            <ShieldCheck className="w-5 h-5 flex-shrink-0" style={{ color: brand.primary }} />
            <div className="text-sm text-neutral-700">{t.secureCheckout}</div>
          </div>
        </div> */}
      </div>

      {/* Copyright - with extra bottom padding for mobile bottom tabs */}
      <div className="border-t border-neutral-200 text-center text-sm text-neutral-600 pt-5 pb-24 md:pb-8">
        © {new Date().getFullYear()} <span className="font-semibold text-neutral-700">SAFSAFAH</span> — {t.rights}
      </div>
    </footer>
  );
}
