'use client';

import { useSyncExternalStore } from 'react';
import { useLocale } from '@/lib/locale-navigation';
import type { SiteSettings } from '@/lib/api/services/settings.service';
import { useAppSelector } from '@/store/hooks';
import FooterBrand from './FooterBrand';
import FooterLinkList from './FooterLinkList';
import FooterSection from './FooterSection';
import {
  FOOTER_ABOUT,
  FOOTER_RIGHTS,
  HELP_LINKS,
  HELP_LINKS_TITLE,
  QUICK_LINKS,
  QUICK_LINKS_TITLE,
} from './footerContent';

interface FooterProps {
  brand: {
    primary: string;
    dark: string;
    light: string;
  };
  settings: SiteSettings;
}

// True in the browser, false while rendering on the server and hydrating.
const subscribeToNothing = () => () => {};

export default function Footer({ brand, settings }: FooterProps) {
  const locale = useLocale();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const isClient = useSyncExternalStore(subscribeToNothing, () => true, () => false);

  // The server cannot know who is signed in, so signed-in links stay hidden until hydration.
  const showAccountLinks = isClient && isAuthenticated;

  return (
    <footer className="bg-neutral-100 border-t-4" style={{ borderTopColor: brand.primary }}>
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
        <FooterBrand about={FOOTER_ABOUT[locale]} color={brand.primary} settings={settings} />

        <FooterSection title={QUICK_LINKS_TITLE[locale]}>
          <FooterLinkList
            links={QUICK_LINKS}
            locale={locale}
            color={brand.primary}
            isAuthenticated={showAccountLinks}
          />
        </FooterSection>

        <FooterSection title={HELP_LINKS_TITLE[locale]}>
          <FooterLinkList
            links={HELP_LINKS}
            locale={locale}
            color={brand.primary}
            isAuthenticated={showAccountLinks}
          />
        </FooterSection>
      </div>

      {/* Extra bottom padding keeps the copyright clear of the mobile tab bar. */}
      <div className="border-t border-neutral-200 text-center text-sm text-neutral-600 pt-5 pb-24 md:pb-8">
        © {new Date().getFullYear()} <span className="font-semibold text-neutral-700">SAFSAFAH</span> —{' '}
        {FOOTER_RIGHTS[locale]}
      </div>
    </footer>
  );
}
