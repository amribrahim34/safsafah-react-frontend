/**
 * Boxes a guest has added, kept in this browser. A tiny store (not Redux) so any component can
 * subscribe with useSyncExternalStore and the cards typed by the shopper survive a reload.
 */
import type { GuestBoxLine } from '@/types/api/box.types';

const KEY = 'guest_boxes';
const EMPTY: GuestBoxLine[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cached: GuestBoxLine[] = EMPTY;

export function readGuestBoxes(): GuestBoxLine[] {
  if (typeof window === 'undefined') return EMPTY;
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      const parsed = raw ? JSON.parse(raw) : EMPTY;
      cached = Array.isArray(parsed) ? parsed : EMPTY;
    } catch {
      cached = EMPTY;
    }
  }
  return cached;
}

function write(lines: GuestBoxLine[]) {
  if (lines.length) localStorage.setItem(KEY, JSON.stringify(lines));
  else localStorage.removeItem(KEY);
  listeners.forEach((listener) => listener());
}

export const guestBoxes = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    window.addEventListener('storage', listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', listener);
    };
  },
  server: () => EMPTY,
  add(line: Omit<GuestBoxLine, 'key'>) {
    // All boxes in one order travel to one address, so the newest choice applies to every box.
    const others = readGuestBoxes().map((l) => ({ ...l, shipsToRecipient: line.shipsToRecipient, recipientPhone: line.recipientPhone }));
    write([...others, { ...line, key: `${Date.now()}-${Math.round(Math.random() * 1e6)}` }]);
  },
  update(key: string, patch: Partial<GuestBoxLine>) {
    write(readGuestBoxes().map((l) => (l.key === key ? { ...l, ...patch } : l)));
  },
  remove(key: string) {
    write(readGuestBoxes().filter((l) => l.key !== key));
  },
  clear() {
    write(EMPTY);
  },
};
