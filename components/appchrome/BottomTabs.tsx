'use client';

import { guestBoxes, readGuestBoxes } from '@/lib/guest-boxes';
import { useSyncExternalStore } from 'react';

import { useAppSelector } from "@/store/hooks";
import { Home, Grid2X2, ShoppingCart, User2, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import type { MouseEvent } from "react";
import { useIsClient } from "@/hooks/useIsClient";
import { BRAND } from "@/content/brand";
import { shouldHideBottomTabs } from "@/lib/bottom-tabs";
import { getFixedT } from '@/lib/i18n-helpers';

export default function BottomTabs() {
  const pathname = usePathname();
  const { locale } = useParams();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const cart = useAppSelector((state) => state.cart.cart);
  const localItems = useAppSelector((state) => state.cart.localItems);
  const guestBoxCount = useSyncExternalStore(guestBoxes.subscribe, readGuestBoxes, guestBoxes.server).length;
  const mounted = useIsClient();
  const authState = mounted ? isAuthenticated : false;

  // Pages with their own fixed bottom bar (sticky add-to-cart, cart/checkout totals, landing
  // order bar) must not have this bar stacked on top of them: it hides their main button.
  if (shouldHideBottomTabs(pathname)) {
    return null;
  }

  // Only count after mount so server and client render the same markup.
  const cartCount = !mounted
    ? 0
    : isAuthenticated
      ? (cart?.totalItems ?? 0)
      : localItems.reduce((sum, li) => sum + li.quantity, 0) + guestBoxCount;

  const t = getFixedT(typeof locale === 'string' ? locale : null, 'common');
  const labels = {
    home:    t('bottomTabs.home'),
    cats:    t('bottomTabs.cats'),
    cart:    t('bottomTabs.cart'),
    account: t('bottomTabs.account'),
  };

  const tabs: Array<{ path: string; icon: LucideIcon; label: string; auth: boolean; badge?: number }> = [
    { path: `/${locale}`,         icon: Home,         label: labels.home,    auth: false },
    { path: `/${locale}/catalog`, icon: Grid2X2,      label: labels.cats,    auth: false },
    // Guests have a cart too (it lives in localStorage), so the cart tab is never auth-gated.
    { path: `/${locale}/cart`,    icon: ShoppingCart, label: labels.cart,    auth: false, badge: cartCount },
    { path: `/${locale}/account`, icon: User2,        label: labels.account, auth: true },
  ];

  // Tapping the tab you are already on does nothing useful, and people tap it again and
  // again. Scrolling back to the top at least answers the tap.
  const handleTabClick = (event: MouseEvent, isActive: boolean) => {
    if (!isActive) return;
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur border-t border-neutral-200 md:hidden pb-[env(safe-area-inset-bottom)]">
      <div className="flex text-xs">
        {tabs.map((tab) => {
          if (tab.auth && !authState) return null;
          const Icon = tab.icon;
          const isActive = pathname === tab.path;
          return (
            <Link
              key={tab.path}
              href={tab.path}
              onClick={(event) => handleTabClick(event, isActive)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex-1 min-h-[56px] py-2 flex flex-col items-center justify-center gap-1 ${
                isActive ? 'font-semibold' : 'text-neutral-600'
              }`}
              style={isActive ? { color: BRAND.primary } : undefined}
            >
              <span className="relative">
                <Icon className="w-5 h-5" />
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className="absolute -top-1.5 -end-2 min-w-[16px] h-4 px-1 rounded-full text-[10px] leading-4 text-center text-white font-bold"
                    style={{ background: BRAND.primary }}
                  >
                    {tab.badge}
                  </span>
                )}
              </span>
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
