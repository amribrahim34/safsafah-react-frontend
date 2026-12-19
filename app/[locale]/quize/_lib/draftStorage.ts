import { DRAFT_STORAGE_KEY } from './quizState';

/**
 * The quiz draft lives in localStorage, so a guest keeps their answers across refreshes, new
 * tabs and later visits without having an account. Storage can be missing or full (private
 * mode, blocked cookies): every call then quietly does nothing and the quiz still works.
 */
export function readDraftRaw(): string | null {
  try {
    return window.localStorage.getItem(DRAFT_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function writeDraftRaw(value: string): void {
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, value);
  } catch {
    // Not being able to remember the answers must never break the quiz.
  }
}

export function clearDraft(): void {
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    // Drafts used to be kept per tab; clear that copy too so it cannot come back.
    window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Same: nothing to clear if storage is unavailable.
  }
}
