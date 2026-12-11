'use client';

import { useEffect, useState } from "react";
import type { BrandColors } from "@/types/models/brand";

interface MiniCartProps {
  /** Set to control the panel from outside; otherwise it opens on the `open-mini-cart` event. */
  open?: boolean;
  onClose?: () => void;
  brand: BrandColors;
  lang: string;
}

export default function MiniCart({ open: controlledOpen, onClose, brand, lang }: MiniCartProps) {
  const [openedByEvent, setOpenedByEvent] = useState(false);
  const isOpen = controlledOpen ?? openedByEvent;

  useEffect(() => {
    const handler = () => setOpenedByEvent(true);
    document.addEventListener('open-mini-cart', handler);
    return () => document.removeEventListener('open-mini-cart', handler);
  }, []);

  const handleClose = () => {
    setOpenedByEvent(false);
    onClose?.();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/30" onClick={handleClose} />
      <div className="absolute right-0 top-0 h-full w-[92%] md:w-[420px] bg-white shadow-xl p-4">
        <div className="flex items-center justify-between">
          <div className="font-bold">{lang === "ar" ? "سلة المشتريات" : "Your bag"}</div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={lang === "ar" ? "إغلاق السلة" : "Close cart"}
            className="text-neutral-600"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
        <div className="mt-3 text-sm text-neutral-700">
          {lang === "ar" ? "منتج واحد مضاف. شحن مجاني فوق 500 جنيه." : "1 item added. Free shipping over 500 EGP."}
        </div>
        <div className="mt-4">
          <button
            type="button"
            className="w-full px-5 py-3 rounded-2xl text-white font-semibold"
            style={{ background: brand.primary }}
          >
            {lang === "ar" ? "إتمام الشراء" : "Checkout"}
          </button>
          <div className="text-xs text-neutral-500 mt-2">
            {lang === "ar" ? "خطوة واحدة أقرب لبشرة متوهجة ✨" : "One step closer to glowing skin ✨"}
          </div>
        </div>
      </div>
    </div>
  );
}
