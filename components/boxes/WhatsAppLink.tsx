'use client';

import type { ReactNode } from 'react';
import { buildWhatsAppUrl } from '@/lib/chat-links';

/** A WhatsApp link with the message already written. Renders nothing without a shop number. */
export default function WhatsAppLink({ number, message, className, children }: { number: string | null | undefined; message: string; className?: string; children: ReactNode }) {
  const url = buildWhatsAppUrl(number, message, '', '');
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
