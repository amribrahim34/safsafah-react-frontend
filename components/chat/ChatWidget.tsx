'use client';

import { X } from 'lucide-react';
import { useParams, usePathname } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { FaWhatsapp } from 'react-icons/fa6';
import { buildWhatsAppUrl, chatMessageKeyFor, chatPlacementFor } from '@/lib/chat-links';
import { trackChat } from '@/lib/chat-tracking';
import { getFixedT } from '@/lib/i18n-helpers';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') || 'https://safsafah.com';
const TEASER_KEY = 'safsafah-chat-teaser';
const OPENED_KEY = 'safsafah-chat-opened';
const HIDDEN_KEY = 'safsafah-chat-hidden';
const DOT_DELAY_MS = 1500;
const TEASER_DELAY_MS = 5000;
const TEASER_VISIBLE_MS = 6000;

function readSession(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSession(key: string, value = '1'): void {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    /* private mode: the choice just isn't remembered after a reload */
  }
}

/** Whether the shopper hid the button. Kept for the visit, so a reload doesn't bring it back. */
const hiddenListeners = new Set<() => void>();
let hiddenNow: boolean | null = null;

function isHidden(): boolean {
  hiddenNow ??= readSession(HIDDEN_KEY) === '1';
  return hiddenNow;
}

function setHidden(hidden: boolean): void {
  hiddenNow = hidden;
  writeSession(HIDDEN_KEY, hidden ? '1' : '0');
  hiddenListeners.forEach((listener) => listener());
}

function subscribeHidden(listener: () => void): () => void {
  hiddenListeners.add(listener);
  return () => hiddenListeners.delete(listener);
}

interface ChatWidgetProps {
  /** Store WhatsApp number from the site settings. */
  whatsapp: string | null | undefined;
}

/**
 * Floating WhatsApp button (bottom right). One tap opens WhatsApp with a message already written
 * and the current page's link attached. Nothing is sent to our servers: it is a plain wa.me link.
 */
export default function ChatWidget({ whatsapp }: ChatWidgetProps) {
  const pathname = usePathname();
  const params = useParams();
  const locale: 'ar' | 'en' = params?.locale === 'en' ? 'en' : 'ar';
  const t = getFixedT(locale, 'common');

  const [teaser, setTeaser] = useState(false);
  const [unread, setUnread] = useState(false);
  const dismissed = useSyncExternalStore(subscribeHidden, isHidden, () => false);
  const [scrolled, setScrolled] = useState(false);

  const placement = chatPlacementFor(pathname);
  // The page's own address, without ad tracking parameters that would fill the message.
  const whatsappUrl = buildWhatsAppUrl(
    whatsapp,
    t(`chatWidget.${chatMessageKeyFor(pathname)}`),
    `${SITE_URL}${pathname ?? ''}`,
    t('chatWidget.pageLabel'),
  );
  const available = placement !== 'hidden' && whatsappUrl !== null;

  useEffect(() => {
    if (placement !== 'lift-always') return;
    const onScroll = () => setScrolled(window.scrollY > 500);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [placement]);

  // Nudge once per visit: a red dot straight away, a speech bubble a few seconds later.
  useEffect(() => {
    if (!available || readSession(OPENED_KEY)) return;
    const dotTimer = setTimeout(() => setUnread(true), DOT_DELAY_MS);
    let showTimer: ReturnType<typeof setTimeout> | undefined;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    if (!readSession(TEASER_KEY)) {
      showTimer = setTimeout(() => {
        writeSession(TEASER_KEY);
        setTeaser(true);
        hideTimer = setTimeout(() => setTeaser(false), TEASER_VISIBLE_MS);
      }, TEASER_DELAY_MS);
    }
    return () => {
      clearTimeout(dotTimer);
      if (showTimer) clearTimeout(showTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [available]);

  if (!available) return null;

  const startChat = () => {
    setTeaser(false);
    setUnread(false);
    writeSession(OPENED_KEY);
    trackChat('chat_start', 'whatsapp');
  };

  const dismiss = () => {
    setTeaser(false);
    setHidden(true);
    trackChat('chat_dismiss');
  };

  const offsetClass =
    placement === 'lift-always'
      ? 'bottom-[calc(6.75rem+env(safe-area-inset-bottom))] md:bottom-[5.75rem]'
      : placement === 'lift-mobile'
        ? 'bottom-[calc(5.75rem+env(safe-area-inset-bottom))] md:bottom-6'
        : 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-6';

  // The first screen of a product page on a phone is price and buy buttons: keep it uncovered.
  const firstScreenClass = placement === 'lift-always' && !scrolled ? 'max-md:hidden' : '';

  if (dismissed) {
    return (
      <button
        type="button"
        onClick={() => setHidden(false)}
        aria-label={t('chatWidget.restore')}
        title={t('chatWidget.restore')}
        className={`fixed right-0 z-[45] grid h-11 w-7 place-items-center rounded-l-full bg-[#25D366] text-white opacity-80 shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/60 ${offsetClass} ${firstScreenClass}`}
      >
        <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
      </button>
    );
  }

  return (
    // Always pinned to the physical right. dir="ltr" keeps the button on that side in Arabic too
    // (items-end follows the writing direction); the bubble restores the page direction.
    <div dir="ltr" className={`fixed right-4 md:right-6 z-[45] flex flex-col items-end gap-6 ${offsetClass} ${firstScreenClass}`}>
      {teaser && (
        <div
          dir={locale === 'ar' ? 'rtl' : 'ltr'}
          className="chat-pop-in relative max-w-[15rem] rounded-2xl rounded-br-sm bg-white py-2.5 pe-11 ps-4 text-sm font-semibold text-neutral-800 shadow-xl ring-1 ring-black/5"
        >
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={startChat}
            className="block text-start focus:outline-none focus-visible:underline"
          >
            {t('chatWidget.teaser')}
          </a>
          <button
            type="button"
            onClick={() => setTeaser(false)}
            aria-label={t('chatWidget.teaserClose')}
            className="absolute inset-y-0 end-0 grid w-10 place-items-center rounded-e-2xl text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="relative">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={startChat}
          aria-label={t('chatWidget.launcher')}
          title={t('chatWidget.launcher')}
          className="chat-wiggle relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg ring-4 ring-white/80 transition hover:bg-[#1ebe5a] focus:outline-none focus-visible:ring-[#25D366]/60"
        >
          <span className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/50 motion-safe:animate-ping" aria-hidden="true" />
          <FaWhatsapp className="relative h-8 w-8" aria-hidden="true" />
          {unread && (
            <span
              className="absolute -end-0.5 -top-0.5 h-4 w-4 rounded-full bg-red-500 ring-2 ring-white"
              aria-hidden="true"
            />
          )}
        </a>
        {/* Big enough to hit on the first try: a miss here opens WhatsApp. */}
        <button
          type="button"
          onClick={dismiss}
          aria-label={t('chatWidget.hide')}
          title={t('chatWidget.hide')}
          className="absolute -left-5 -top-5 grid h-8 w-8 place-items-center rounded-full bg-white text-neutral-700 shadow-md ring-1 ring-black/15 before:absolute before:-inset-2 before:content-[''] hover:text-neutral-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
