/**
 * A promo code the shopper has picked up (from a promoter link like ?promo=CODE, or typed into
 * the cart as a guest) but that can only be applied once they are signed in, because the
 * server applies codes to the account's cart. It is kept in localStorage until the cart page
 * applies it.
 */
const KEY = 'pending_promo';

// Lets React components follow the stored code (see hooks/usePendingPromo).
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export function subscribePendingPromo(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener('storage', listener); // another tab changed it
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

const CODE_PATTERN = /^[A-Za-z0-9_-]{2,32}$/;

/** Normalises a code, or returns null when it could not be a real code. */
export function normalizePromoCode(raw: string | null | undefined): string | null {
  const value = (raw ?? '').trim();
  return CODE_PATTERN.test(value) ? value.toUpperCase() : null;
}

export function getPendingPromo(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return normalizePromoCode(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function setPendingPromo(raw: string): string | null {
  const code = normalizePromoCode(raw);
  if (!code || typeof window === 'undefined') return null;
  try {
    localStorage.setItem(KEY, code);
  } catch {
    /* private mode: the code just will not survive a reload */
  }
  notify();
  return code;
}

export function clearPendingPromo(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  notify();
}

/**
 * Picks what to tell the shopper after a failed apply. The server's own text is kept when it
 * is written in the page's language (it can say "expired" or "minimum order" and so on), but
 * the English validation sentence ("The selected code is invalid.") is replaced by our wording.
 */
export function promoErrorKind(
  message: string | null | undefined,
  lang: 'ar' | 'en',
): { kind: 'network' | 'invalid' } | { kind: 'server'; text: string } {
  const text = (message ?? '').trim();
  if (!text || /network|timeout/i.test(text)) return { kind: 'network' };
  if (text.length > 140) return { kind: 'invalid' };
  const hasArabic = /[؀-ۿ]/.test(text);
  if (lang === 'ar' && hasArabic) return { kind: 'server', text };
  if (lang === 'en' && !hasArabic && !/selected code|invalid|code field/i.test(text)) {
    return { kind: 'server', text };
  }
  return { kind: 'invalid' };
}
