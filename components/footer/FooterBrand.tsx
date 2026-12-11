import Image from 'next/image';
import { FaFacebook, FaInstagram, FaTiktok, FaWhatsapp } from 'react-icons/fa6';
import type { IconType } from 'react-icons';
import type { SiteSettings } from '@/lib/api/services/settings.service';
import logo from '../../assets/safsafah-logo1.png';

interface FooterBrandProps {
  about: string;
  color: string;
  settings?: SiteSettings;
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
        <div className="flex gap-1 mt-4">
          {socials.map(
            ({ label, href, Icon }) =>
              href && (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="hover:bg-neutral-200 rounded-full p-1.5 transition-colors"
                >
                  <Icon className="w-5 h-5" style={{ color }} />
                </a>
              ),
          )}
        </div>
      )}
    </div>
  );
}
