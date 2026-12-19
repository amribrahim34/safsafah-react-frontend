'use client';

import { Check, Link2, MoreHorizontal, Share2 } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { FaFacebookF, FaTelegram, FaWhatsapp, FaXTwitter } from 'react-icons/fa6';
import { useIsClient } from '@/hooks/useIsClient';
import { pushDataLayer } from '@/lib/analytics';
import { getFixedT } from '@/lib/i18n-helpers';
import {
  SHARE_NETWORKS,
  absoluteShareUrl,
  buildShareHref,
  siteOrigin,
  type ShareNetwork,
} from '@/lib/share';

const ICONS: Record<ShareNetwork, ReactNode> = {
  whatsapp: <FaWhatsapp className="h-4 w-4 flex-shrink-0" aria-hidden="true" />,
  telegram: <FaTelegram className="h-4 w-4 flex-shrink-0" aria-hidden="true" />,
  facebook: <FaFacebookF className="h-4 w-4 flex-shrink-0" aria-hidden="true" />,
  x: <FaXTwitter className="h-4 w-4 flex-shrink-0" aria-hidden="true" />,
};

const COPIED_MS = 2000;

interface ShareButtonsProps {
  /** What the recipient sees next to the link: the product, brand or article name. */
  title: string;
  locale: string;
  /**
   * Page to share, as a path or a full URL. Leave out to share the page the visitor is on
   * (without its query string).
   */
  url?: string;
  /**
   * `inline` shows every option in a row (article footer / sidebar).
   * `menu` is a single "Share" button that opens the options, for page headers.
   */
  variant?: 'inline' | 'menu';
  /** `inline` only: show the small "Share" heading above the row. */
  showHeading?: boolean;
  className?: string;
}

function track(method: string, path: string): void {
  pushDataLayer({ event: 'share', method, content_type: 'page', page_path: path });
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API is blocked on insecure origins and some in-app browsers.
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(el);
    return ok;
  }
}

const OPTION_CLASS =
  'flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700 transition-all hover:border-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

export default function ShareButtons({
  title,
  locale,
  url,
  variant = 'inline',
  showHeading = false,
  className = '',
}: ShareButtonsProps) {
  const t = getFixedT(locale, 'common');
  const isRTL = locale === 'ar';
  const pathname = usePathname();
  const shareUrl = absoluteShareUrl(url ?? pathname ?? '/', siteOrigin(process.env.NEXT_PUBLIC_SITE_URL));
  const trackPath = pathname ?? '';

  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  // Only known in the browser, so it stays false through hydration to match the server's markup.
  const isClient = useIsClient();
  const canNativeShare = isClient && typeof navigator.share === 'function';

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleCopy = useCallback(async () => {
    if (await copyText(shareUrl)) {
      setCopied(true);
      track('copy_link', trackPath);
    }
  }, [shareUrl, trackPath]);

  const handleNativeShare = useCallback(async () => {
    try {
      await navigator.share({ title, url: shareUrl });
      track('native', trackPath);
      setOpen(false);
    } catch {
      /* the visitor closed the share sheet */
    }
  }, [shareUrl, title, trackPath]);

  const labels: Record<ShareNetwork, string> = {
    whatsapp: t('shareButtons.whatsapp'),
    telegram: t('shareButtons.telegram'),
    facebook: t('shareButtons.facebook'),
    x: t('shareButtons.x'),
  };

  const options = (
    <>
      <button type="button" onClick={handleCopy} className={OPTION_CLASS}>
        {copied ? (
          <Check className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
        ) : (
          <Link2 className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
        )}
        {copied ? t('shareButtons.copied') : t('shareButtons.copy')}
      </button>

      {SHARE_NETWORKS.map((network) => (
        <a
          key={network}
          href={buildShareHref(network, shareUrl, title)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={labels[network]}
          onClick={() => track(network, trackPath)}
          className={OPTION_CLASS}
        >
          {ICONS[network]}
          <span className={variant === 'inline' ? 'hidden sm:inline' : undefined}>{labels[network]}</span>
        </a>
      ))}

      {canNativeShare && (
        <button type="button" onClick={handleNativeShare} className={OPTION_CLASS}>
          <MoreHorizontal className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
          {t('shareButtons.more')}
        </button>
      )}
    </>
  );

  const liveRegion = (
    <span role="status" aria-live="polite" className="sr-only">
      {copied ? t('shareButtons.copied') : ''}
    </span>
  );

  if (variant === 'menu') {
    return (
      <div ref={rootRef} dir={isRTL ? 'rtl' : 'ltr'} className={`relative inline-block ${className}`}>
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={menuId}
          aria-haspopup="true"
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 transition-all hover:border-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          {t('shareButtons.share')}
        </button>

        {open && (
          <>
            {/* Phones: bottom sheet over a dim backdrop, so it clears the sticky bar and chat bubble. */}
            <div
              aria-hidden="true"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[59] bg-black/40 sm:hidden"
            />
            <div
              id={menuId}
              className="fixed inset-x-0 bottom-0 z-[60] grid grid-cols-2 gap-2 rounded-t-2xl border-t border-neutral-200 bg-white p-4 pb-6 shadow-2xl sm:absolute sm:inset-x-auto sm:bottom-auto sm:end-0 sm:top-full sm:z-30 sm:mt-2 sm:flex sm:w-56 sm:flex-col sm:rounded-2xl sm:border sm:p-3 sm:shadow-lg [&>*]:w-full"
            >
              {options}
            </div>
          </>
        )}
        {liveRegion}
      </div>
    );
  }

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} className={className}>
      {showHeading && (
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-neutral-400">
          {t('shareButtons.share')}
        </h2>
      )}
      <div className="flex flex-wrap gap-2">{options}</div>
      {liveRegion}
    </div>
  );
}
