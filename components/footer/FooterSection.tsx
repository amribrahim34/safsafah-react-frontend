'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

interface FooterSectionProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

/**
 * A titled footer column. On mobile it starts collapsed (the links are still in the page, just
 * hidden, so they stay crawlable); on desktop it is always open.
 */
export default function FooterSection({ title, children, defaultOpen = false }: FooterSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between font-semibold text-neutral-900 py-2 sm:hidden"
        type="button"
        aria-expanded={isOpen}
      >
        <span>{title}</span>
        <ChevronDown
          className={`w-5 h-5 text-neutral-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <div className="hidden sm:block font-semibold mb-4 text-neutral-900 uppercase text-xs tracking-widest">
        {title}
      </div>

      <div className={`${isOpen ? 'block' : 'hidden'} sm:block`}>{children}</div>

      <div className="h-px bg-neutral-200 mt-3 sm:hidden" />
    </div>
  );
}
