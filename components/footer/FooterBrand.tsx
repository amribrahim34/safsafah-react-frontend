'use client';

import type { MouseEvent } from 'react';
import Image from 'next/image';
import { FaFacebook, FaInstagram, FaTiktok, FaWhatsapp } from 'react-icons/fa6';
import type { IconType } from 'react-icons';
import type { SiteSettings } from '@/lib/api/services/settings.service';
import { trackChat } from '@/lib/chat-tracking';
import logo from '../../assets/safsafah-logo1.png';

interface FooterBrandProps {
  about: string;
  color: string;
  settings?: SiteSettings;
}

/** The browsers built into Facebook, Messenger and Instagram. */
const IN_APP_BROWSER = /FBAN|FBAV|FB_IAB|Instagram/;

/**
 * Those browsers can ignore a new-tab link, so shoppers tap it again and again. There the page
 * opens in the same tab; "back" returns to the store.
 */
function openInSameTabInApp(event: MouseEvent<HTMLAnchorElement>) {
  if (!IN_APP_BROWSER.test(navigator.userAgent)) return;
  event.preventDefault();
  window.location.assign(event.currentTarget.href);
}

interface SocialLink {
  label: string;
  href: string | null | undefined;
  Icon: IconType;
}

/** Logo, one-line description and the social links that are set in the site settings. */
export default function FooterBrand({ about, color, settings }: FooterBrandProps) {
  const socials: SocialLink[] = [
    { label: 'Facebook', href: settings?.facebook, Icon: FaFacebook },
    { label: 'Instagram', href: settings?.instagram, Icon: FaInstagram },
    { label: 'TikTok', href: settings?.tiktok, Icon: FaTiktok },
    {
      label: 'WhatsApp',
      href: settings?.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}` : undefined,
      Icon: FaWhatsapp,
    },
  ];

  // Machine-readable contact links (tel:/mailto:) so agents and phones can act on them.
  const phoneDigits = settings?.mobile?.replace(/\D/g, '') || '';
  const phoneE164 = phoneDigits ? (phoneDigits.startsWith('0') ? `+2${phoneDigits}` : `+${phoneDigits}`) : '';
  const phoneHref = phoneE164 ? `tel:${phoneE164}` : '';
  const phoneLabel = phoneE164;

  return (
    <div>
      <div className="flex items-center gap-3">
        <Image
          src={logo}
          alt="SAFSAFAH"
          width={44}
          height={16}
          sizes="44px"
          className="w-11 h-11 rounded-2xl object-contain"
        />
        <div className="font-extrabold text-xl tracking-tight pb-0.5 border-b-2" style={{ borderColor: color }}>
          SAFSAFAH
        </div>
      </div>
      <p className="mt-4 text-neutral-600 text-sm leading-relaxed">{about}</p>
      {settings && (
        <div className="flex gap-2 mt-4">
          {socials.map(
            ({ label, href, Icon }) =>
              href && (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  onClick={
                    label === 'WhatsApp'
                      ? () => trackChat('chat_start', 'whatsapp')
                      : label === 'Facebook' || label === 'Instagram'
                        ? openInSameTabInApp
                        : undefined
                  }
                  className="hover:bg-neutral-200 rounded-full p-2.5 transition-colors"
                >
                  <Icon className="w-8 h-8" style={{ color }} />
                </a>
              ),
          )}
        </div>
      )}
      {(phoneHref || settings?.email) && (
        <ul className="mt-4 space-y-1 text-sm text-neutral-600">
          {phoneHref && (
            <li>
              <a href={phoneHref} dir="ltr" className="hover:underline">
                {phoneLabel}
              </a>
            </li>
          )}
          {settings?.email && (
            <li>
              <a href={`mailto:${settings.email}`} className="hover:underline">
                {settings.email}
              </a>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
