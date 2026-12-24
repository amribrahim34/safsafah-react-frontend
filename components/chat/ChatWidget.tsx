'use client';

import { Send, X } from 'lucide-react';
import { useParams, usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { FaFacebookMessenger, FaWhatsapp } from 'react-icons/fa6';
import {
  buildMessengerUrl,
  buildWhatsAppUrl,
  chatPlacementFor,
  pageUrlForChat,
  whatsappNumber,
} from '@/lib/chat-links';
import { trackChat } from '@/lib/chat-tracking';
import { getFixedT } from '@/lib/i18n-helpers';

const TEASER_KEY = 'safsafah-chat-teaser';
const OPENED_KEY = 'safsafah-chat-opened';
const DOT_DELAY_MS = 1500;
const TEASER_DELAY_MS = 5000;
const TEASER_VISIBLE_MS = 12000;

function readSession(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSession(key: string): void {
  try {
    sessionStorage.setItem(key, '1');
  } catch {
    /* private mode: the teaser may just show again */
  }
}

interface ChatWidgetProps {
  /** Store WhatsApp number from the site settings. */
  whatsapp: string | null | undefined;
  /** Facebook page address from the site settings; Messenger's m.me link is derived from it. */
  facebook: string | null | undefined;
}

/**
 * Floating chat button (bottom right) that opens a small welcome window. The message typed there
 * goes to the store's WhatsApp with the current page's link attached; Messenger opens the page's
 * inbox. Nothing is sent to our servers: both buttons are plain links to wa.me / m.me.
 */
export default function ChatWidget({ whatsapp, facebook }: ChatWidgetProps) {
  const pathname = usePathname();
  const params = useParams();
  const locale: 'ar' | 'en' = params?.locale === 'en' ? 'en' : 'ar';
  const t = getFixedT(locale, 'common');
  const dialogId = useId();

  // The window belongs to the page it was opened on, so navigating closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn !== null && openedOn === pathname;
  const [message, setMessage] = useState('');
  const [teaser, setTeaser] = useState(false);
  const [unread, setUnread] = useState(false);
  // Not stored: the button comes back on reload, or from the edge tab.
  const [dismissed, setDismissed] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const launcherRef = useRef<HTMLButtonElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sendRef = useRef<HTMLAnchorElement>(null);

  const placement = chatPlacementFor(pathname);
  const hasWhatsapp = whatsappNumber(whatsapp).length >= 8;
  const messengerUrl = buildMessengerUrl(facebook);
  const available = placement !== 'hidden' && (hasWhatsapp || messengerUrl !== null);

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

  const openChat = useCallback(() => {
    setOpenedOn(pathname);
    setTeaser(false);
    setUnread(false);
    writeSession(OPENED_KEY);
    trackChat('chat_open');
  }, [pathname]);

  const closeChat = useCallback(() => {
    setOpenedOn(null);
    launcherRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    // On phones, focusing the box would pop the keyboard over the welcome message.
    if (window.matchMedia('(min-width: 768px)').matches) textareaRef.current?.focus();
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') closeChat();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, closeChat]);

  if (!available) return null;

  const dismiss = () => {
    setTeaser(false);
    setDismissed(true);
    trackChat('chat_dismiss');
  };

  // Read at render time so the link always carries the page the visitor is on right now.
  const pageUrl = open ? pageUrlForChat(window.location.href) : '';
  const whatsappUrl = open
    ? buildWhatsAppUrl(whatsapp, message.trim() || t('chatWidget.defaultMessage'), pageUrl, t('chatWidget.pageLabel'))
    : null;

  const onTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      sendRef.current?.click();
    }
  };

  const quickReplies = [t('chatWidget.quickPrice'), t('chatWidget.quickOrder'), t('chatWidget.quickSkin')];

  const offsetClass =
    placement === 'lift-always'
      ? 'bottom-[calc(6.75rem+env(safe-area-inset-bottom))] md:bottom-[5.75rem]'
      : placement === 'lift-mobile'
        ? 'bottom-[calc(5.75rem+env(safe-area-inset-bottom))] md:bottom-6'
        : 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-6';

  // The first screen of a product page on a phone is price and buy buttons: keep it uncovered.
  const firstScreenClass = placement === 'lift-always' && !scrolled && !open ? 'max-md:hidden' : '';

  if (dismissed) {
    return (
      <button
        type="button"
        onClick={() => setDismissed(false)}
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
    // (items-end follows the writing direction); the window and bubble restore the page direction.
    <div dir="ltr" className={`fixed right-4 md:right-6 z-[45] flex flex-col items-end gap-3 ${offsetClass} ${firstScreenClass}`}>
      {open && (
        <div
          id={dialogId}
          role="dialog"
          dir={locale === 'ar' ? 'rtl' : 'ltr'}
          aria-label={t('chatWidget.title')}
          className="chat-pop-in w-[calc(100vw-2rem)] max-w-[22.5rem] max-h-[calc(100dvh-9rem)] overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-2xl ring-1 ring-black/5 md:w-[22.5rem]"
        >
          <div className="flex items-center gap-3 bg-brand px-4 py-3 text-white">
            <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15">
              <FaWhatsapp className="h-6 w-6" aria-hidden="true" />
              <span className="absolute bottom-0 end-0 h-3 w-3 rounded-full bg-[#4ade80] ring-2 ring-brand" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-bold leading-tight">{t('chatWidget.title')}</p>
              <p className="truncate text-xs text-white/85">{t('chatWidget.subtitle')}</p>
            </div>
            <button
              type="button"
              onClick={closeChat}
              aria-label={t('chatWidget.close')}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/90 transition hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-3 bg-neutral-50 p-4">
            <p className="max-w-[90%] rounded-2xl rounded-ss-sm bg-white px-3.5 py-2.5 text-sm leading-relaxed text-neutral-800 shadow-sm">
              {t('chatWidget.greeting')}
            </p>

            {hasWhatsapp && (
              <>
                <div className="flex flex-wrap gap-2">
                  {quickReplies.map((reply) => (
                    <button
                      key={reply}
                      type="button"
                      onClick={() => {
                        setMessage(reply);
                        textareaRef.current?.focus();
                      }}
                      className="rounded-full border border-brand/30 bg-white px-3 py-1.5 text-xs font-medium text-brand-dark transition hover:bg-brand/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      {reply}
                    </button>
                  ))}
                </div>

                <div>
                  <label htmlFor={`${dialogId}-message`} className="sr-only">
                    {t('chatWidget.messageLabel')}
                  </label>
                  <textarea
                    id={`${dialogId}-message`}
                    ref={textareaRef}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    onKeyDown={onTextareaKeyDown}
                    rows={3}
                    maxLength={500}
                    placeholder={t('chatWidget.placeholder')}
                    // 16px on phones: anything smaller makes iOS zoom the page when the box is focused.
                    className="block w-full resize-none rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-base text-neutral-900 placeholder:text-neutral-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30 md:text-sm"
                  />
                  <p className="mt-1.5 text-xs text-neutral-500">{t('chatWidget.pageNote')}</p>
                </div>

                <a
                  ref={sendRef}
                  href={whatsappUrl ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackChat('chat_start', 'whatsapp')}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-base font-bold text-white shadow-sm transition hover:bg-[#1ebe5a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366] focus-visible:ring-offset-2"
                >
                  <FaWhatsapp className="h-5 w-5" aria-hidden="true" />
                  {t('chatWidget.sendWhatsapp')}
                  <Send className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                </a>
              </>
            )}

            {hasWhatsapp && messengerUrl && (
              <div className="flex items-center gap-3 text-xs text-neutral-400" aria-hidden="true">
                <span className="h-px flex-1 bg-neutral-200" />
                {t('chatWidget.or')}
                <span className="h-px flex-1 bg-neutral-200" />
              </div>
            )}

            {messengerUrl && (
              <a
                href={messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackChat('chat_start', 'messenger')}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm font-bold text-neutral-800 transition hover:bg-neutral-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0084ff] focus-visible:ring-offset-2"
              >
                <FaFacebookMessenger className="h-5 w-5 text-[#0084ff]" aria-hidden="true" />
                {t('chatWidget.messenger')}
              </a>
            )}
          </div>
        </div>
      )}

      {!open && teaser && (
        <div
          dir={locale === 'ar' ? 'rtl' : 'ltr'}
          className="chat-pop-in relative max-w-[15rem] rounded-2xl rounded-br-sm bg-white py-2.5 pe-9 ps-4 text-sm font-semibold text-neutral-800 shadow-xl ring-1 ring-black/5"
        >
          <button
            type="button"
            onClick={openChat}
            className="text-start focus:outline-none focus-visible:underline"
          >
            {t('chatWidget.teaser')}
          </button>
          <button
            type="button"
            onClick={() => setTeaser(false)}
            aria-label={t('chatWidget.teaserClose')}
            className="absolute end-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="relative">
        <button
          ref={launcherRef}
          type="button"
          onClick={() => (open ? closeChat() : openChat())}
          aria-label={open ? t('chatWidget.close') : t('chatWidget.launcher')}
          aria-expanded={open}
          aria-controls={open ? dialogId : undefined}
          title={t('chatWidget.launcher')}
          className={`relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg ring-4 ring-white/80 transition hover:bg-[#1ebe5a] focus:outline-none focus-visible:ring-[#25D366]/60 ${
            open ? '' : 'chat-wiggle'
          }`}
        >
          {!open && (
            <span className="absolute inset-0 rounded-full bg-[#25D366]/50 motion-safe:animate-ping" aria-hidden="true" />
          )}
          {open ? (
            <X className="relative h-6 w-6" aria-hidden="true" />
          ) : (
            <FaWhatsapp className="relative h-8 w-8" aria-hidden="true" />
          )}
          {!open && unread && (
            <span
              className="absolute -end-0.5 -top-0.5 h-4 w-4 rounded-full bg-red-500 ring-2 ring-white"
              aria-hidden="true"
            />
          )}
        </button>
        {!open && (
          <button
            type="button"
            onClick={dismiss}
            aria-label={t('chatWidget.hide')}
            title={t('chatWidget.hide')}
            className="absolute -left-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-white text-neutral-500 shadow ring-1 ring-black/10 before:absolute before:-inset-1.5 before:content-[''] hover:text-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
