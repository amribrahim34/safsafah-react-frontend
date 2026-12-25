'use client';

import { guestBoxes, readGuestBoxes } from '@/lib/guest-boxes';
import { logger } from '@/lib/logger';
import { Menu, ShoppingBag } from 'lucide-react';
import { useIsClient } from '@/hooks/useIsClient';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { logout } from '@/store/slices/authSlice';
import { getLocalizedPath } from '@/lib/locale-navigation';
import { getFixedT } from '@/lib/i18n-helpers';
import logo from '../../assets/safsafah-logo1.png';
import { useState, useEffect, useCallback, Suspense, useSyncExternalStore } from 'react';
import LanguageSwitcher from './LanguageSwitcher';
import DesktopNav from './DesktopNav';
import SearchBar from './SearchBar';
import ProfileDropdown from './ProfileDropdown';
import CartDrawer from './CartDrawer';
import MobileMenuDrawer from './MobileMenuDrawer';
import { useAuthModal } from '@/hooks/useAuthModal';

interface HeaderProps {
  /** There are gift boxes to sell, so the menu links to them. */
  showBoxes?: boolean;
  brand: {
    primary: string;
    dark: string;
    light: string;
  };
}

/**
 * Isolates useSearchParams() inside its own Suspense boundary so the rest of
 * the header renders synchronously during SSR without streaming fallback gaps.
 */
function SearchParamsSync({ onSync }: { onSync: (query: string) => void }) {
  const searchParams = useSearchParams();
  const query = searchParams.get('searchQuery') ?? '';

  useEffect(() => {
    onSync(query);
  }, [query, onSync]);

  return null;
}

export default function Header({ brand, showBoxes = false }: HeaderProps) {
  const openAuth = useAuthModal();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const params = useParams();
  // Landing pages slim the header on a sideways phone so the order button stays in view.
  const isLanding = usePathname()?.includes('/landing/') ?? false;
  const locale = params?.locale as string | undefined;
  const lang = (locale === 'en' || locale === 'ar') ? locale : 'ar';

  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const cart = useAppSelector((state) => state.cart.cart);
  const localItems = useAppSelector((state) => state.cart.localItems);
  const guestBoxCount = useSyncExternalStore(guestBoxes.subscribe, readGuestBoxes, guestBoxes.server).length;

  const mounted = useIsClient();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSyncSearchQuery = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const isRTL = lang === 'ar';
  const t = getFixedT(lang, 'home');
  const searchPlaceholder = t('search');

  const totalItems = isAuthenticated
    ? (cart?.totalItems ?? 0)
    : localItems.reduce((sum, li) => sum + li.quantity, 0) + guestBoxCount;

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (isProfileOpen && !target.closest('.profile-dropdown-container')) setIsProfileOpen(false);
      if (isMobileMenuOpen && !target.closest('.mobile-menu-container') && !target.closest('.mobile-menu-button')) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isProfileOpen, isMobileMenuOpen]);

  // Prevent body scroll when mobile menu or cart drawer is open
  useEffect(() => {
    document.body.style.overflow = (isMobileMenuOpen || isCartOpen) ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [isMobileMenuOpen, isCartOpen]);

  const navItems = [
    { label: isRTL ? 'الرئيسية' : 'Home', path: '/' },
    { label: isRTL ? 'المتجر' : 'Shop', path: '/catalog' },
    ...(showBoxes ? [{ label: isRTL ? 'بوكسات الهدايا' : 'Gift Boxes', path: '/boxes' }] : []),
    { label: isRTL ? 'المدونة' : 'Blog', path: '/blog' },
    { label: isRTL ? 'اختبار البشرة' : 'Skin Quiz', path: '/quize' },
    { label: isRTL ? 'من نحن' : 'About', path: '/about' },
    { label: isRTL ? 'تواصل معنا' : 'Contact', path: '/contact' },
  ];

  const handleSearch = () => {
    const trimmed = searchQuery.trim();
    const path = trimmed ? `/catalog?searchQuery=${encodeURIComponent(trimmed)}` : '/catalog';
    router.push(getLocalizedPath(path, lang));
  };

  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
    } catch (error) {
      logger.error('Logout failed:', error);
    } finally {
      router.push(getLocalizedPath('/', lang));
    }
  };

  const cartBadge = mounted && totalItems > 0 && (
    <span
      className="absolute -top-1.5 -right-1.5 h-5 min-w-[20px] px-1 rounded-full text-[11px] flex items-center justify-center text-white"
      style={{ background: brand.primary }}
    >
      {totalItems}
    </span>
  );

  return (
    <>
      <Suspense fallback={null}>
        <SearchParamsSync onSync={handleSyncSearchQuery} />
      </Suspense>

      <MobileMenuDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navItems={navItems}
        lang={lang}
        brandPrimary={brand.primary}
        isRTL={isRTL}
        isAuthenticated={mounted && isAuthenticated}
        onLogout={handleLogout}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        isRTL={isRTL}
        brandPrimary={brand.primary}
        lang={lang}
        mounted={mounted}
      />

      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/70">
        {/* Mobile header row */}
        <div className={`xl:hidden relative h-[60px] flex items-center px-4 ${isLanding ? 'short:h-11' : ''}`}>
          {/* Hamburger — always physically left */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="mobile-menu-button absolute left-4 p-2 hover:bg-neutral-100 rounded-xl transition-colors"
            aria-label={t('header.openMenu')}
            aria-expanded={isMobileMenuOpen}
          >
            <Menu className="w-6 h-6 text-neutral-800" aria-hidden="true" />
          </button>

          {/* Logo — always physically centered */}
          <Link
            href={getLocalizedPath('/', lang)}
            className="absolute left-1/2 -translate-x-1/2 flex items-center"
          >
            <Image src={logo} alt="SAFSAFAH" width={80} height={29} className={`h-auto rounded-2xl object-contain ${isLanding ? 'short:w-16' : ''}`} />
          </Link>

          {/* Right group: Login/Profile + Cart — always physically right */}
          <div className="absolute right-4 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsCartOpen(!isCartOpen)}
              className="relative p-2 hover:bg-neutral-100 rounded-xl transition-colors"
              aria-label={t('header.cart')}
              aria-expanded={isCartOpen}
            >
              <ShoppingBag className="w-6 h-6 text-neutral-800" aria-hidden="true" />
              {cartBadge}
            </button>
          </div>
        </div>

        {/* Desktop header row */}
        <div className="hidden xl:flex max-w-7xl mx-auto px-4 py-3 items-center gap-3">
          {/* Logo */}
          <Link href={getLocalizedPath('/', lang)} className="flex items-center gap-3 shrink-0">
            <Image src={logo} alt="SAFSAFAH" width={100} height={36} className="h-auto rounded-2xl object-contain" />
          </Link>

          {/* Desktop Nav */}
          <DesktopNav navItems={navItems} lang={lang} brandPrimary={brand.primary} />

          {/* Desktop Search */}
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onSearch={handleSearch}
            brandPrimary={brand.primary}
            placeholder={searchPlaceholder}
            isRTL={isRTL}
          />
          {/* Actions */}
          <div className="flex items-center gap-2 md:gap-3 shrink-0 order-4">
            <div className="hidden md:flex">
              <LanguageSwitcher />
            </div>

            {/* Login — not authenticated */}
            {mounted && !isAuthenticated && (
              <button
                type="button"
                onClick={() => openAuth({ view: 'login' })}
                className="text-sm font-semibold px-4 py-2 rounded-xl border border-neutral-200 hover:bg-neutral-50 transition-colors whitespace-nowrap order-4"
                style={{ color: brand.primary }}
              >
                {t('header.login')}
              </button>
            )}

            {/* Profile dropdown — authenticated */}
            {mounted && isAuthenticated && (
              <ProfileDropdown
                isRTL={isRTL}
                brandPrimary={brand.primary}
                lang={lang}
                isOpen={isProfileOpen}
                onToggle={() => setIsProfileOpen(!isProfileOpen)}
                onClose={() => setIsProfileOpen(false)}
                onLogout={handleLogout}
              />
            )}

            {/* Cart button */}
            <button
              type="button"
              onClick={() => setIsCartOpen(!isCartOpen)}
              className="hidden md:flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl text-white hover:opacity-90 transition-opacity whitespace-nowrap"
              style={{ background: brand.primary }}
              aria-label={t('header.cart')}
              aria-expanded={isCartOpen}
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              {t('header.cart')}
              {mounted && totalItems > 0 && (
                <span className="bg-white/30 text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full tabular-nums">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

      </header>

      {/* Mobile search sits below the sticky header, not inside it: pinned, it permanently
          took a second row of the small screen. It is still the first thing under the logo. */}
      <div className={`bg-white xl:hidden ${isLanding ? 'short:hidden' : ''}`}>
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          onSearch={handleSearch}
          brandPrimary={brand.primary}
          placeholder={searchPlaceholder}
          isRTL={isRTL}
          isMobile
        />
      </div>
    </>
  );
}
