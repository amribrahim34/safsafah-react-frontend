import Link from 'next/link';
import { getLocalizedPath, type Locale } from '@/lib/locale-navigation';
import type { FooterLink } from './footerContent';

interface FooterLinkListProps {
  links: FooterLink[];
  locale: Locale;
  color: string;
  isAuthenticated: boolean;
}

export default function FooterLinkList({ links, locale, color, isAuthenticated }: FooterLinkListProps) {
  return (
    <ul className="space-y-2 text-sm">
      {links.map((link) => (
        <li key={link.path} className={link.authOnly && !isAuthenticated ? '!hidden' : ''}>
          <Link
            href={getLocalizedPath(link.path, locale)}
            className="hover:underline transition-colors"
            style={{ color }}
          >
            {link.label[locale]}
          </Link>
        </li>
      ))}
    </ul>
  );
}
