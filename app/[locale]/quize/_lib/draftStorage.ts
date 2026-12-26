import { DRAFT_STORAGE_KEY } from './quizState';

/**
 * The quiz draft is written to both stores: sessionStorage keeps the answers through a reload or
 * a failed load in this tab, localStorage keeps them for new tabs and later visits. Either can be
 * missing or full (private mode, in-app browsers, blocked cookies), so each is tried on its own
 * and the quiz still works without both.
 */
const STORES = ['sessionStorage', 'localStorage'] as const;

export function readDraftRaw(): string | null {
  for (const store of STORES) {
    try {
      const value = window[store].getItem(DRAFT_STORAGE_KEY);
      if (value !== null) return value;
    } catch {
      // Try the other one.
    }
  }
  return null;
}

export function writeDraftRaw(value: string): void {
  for (const store of STORES) {
    try {
      window[store].setItem(DRAFT_STORAGE_KEY, value);
    } catch {
      // Not being able to remember the answers must never break the quiz.
    }
  }
}

export function clearDraft(): void {
  for (const store of STORES) {
    try {
      window[store].removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Nothing to clear if storage is unavailable.
    }
  }
}
