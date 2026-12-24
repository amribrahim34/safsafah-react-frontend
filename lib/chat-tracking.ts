import { pushDataLayer } from '@/lib/analytics';

export type ChatChannel = 'whatsapp' | 'messenger';

/** The shopper opened the chat window, hid its button, or started a chat from a WhatsApp / Messenger link. */
export function trackChat(event: 'chat_open' | 'chat_start' | 'chat_dismiss', channel?: ChatChannel): void {
  if (typeof window === 'undefined') return;
  pushDataLayer({
    event,
    ...(channel ? { chat_channel: channel } : {}),
    page_path: window.location.pathname,
  });
}
