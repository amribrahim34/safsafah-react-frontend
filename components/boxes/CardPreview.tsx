'use client';

import { createContext, useContext, useState } from 'react';

const CardPreview = createContext<{ message: string; setMessage: (message: string) => void }>({ message: '', setMessage: () => {} });

export const useCardPreview = () => useContext(CardPreview);

/** Lets the card resting on the tray show the message being chosen further down the page. */
export function CardPreviewProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState('');
  return <CardPreview.Provider value={{ message, setMessage }}>{children}</CardPreview.Provider>;
}

/** The paper card on the tray. A copy of the card in the form, so screen readers skip it. */
export function TrayCard() {
  const { message } = useCardPreview();
  if (!message) return null;
  return (
    <p
      aria-hidden
      dir="auto"
      className="ph-no-capture relative z-10 mx-auto -mt-4 w-[86%] -rotate-1 whitespace-pre-line rounded-lg border border-brand-ink/10 bg-brand-cream px-4 py-4 text-center font-semibold leading-loose text-brand-ink shadow-md"
    >
      {message}
    </p>
  );
}
