import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/**
 * The sign-in window (a centered dialog on desktop, a bottom drawer on mobile).
 * It replaces the old full login / signup pages: any part of the site can open it
 * and the visitor stays on the page they were on.
 */
export type AuthModalView = 'login' | 'signup' | 'forgot';

export interface AuthModalState {
  open: boolean;
  view: AuthModalView;
  /** In-site path (without locale) to go to after signing in. Null: stay on the current page. */
  next: string | null;
  /** Optional line shown above the form, e.g. "Sign in to save your results". */
  reason: string | null;
}

const initialState: AuthModalState = {
  open: false,
  view: 'login',
  next: null,
  reason: null,
};

const authModalSlice = createSlice({
  name: 'authModal',
  initialState,
  reducers: {
    openAuthModal(
      state,
      action: PayloadAction<{ view?: AuthModalView; next?: string | null; reason?: string | null } | undefined>,
    ) {
      state.open = true;
      state.view = action.payload?.view ?? 'login';
      state.next = action.payload?.next ?? null;
      state.reason = action.payload?.reason ?? null;
    },
    setAuthModalView(state, action: PayloadAction<AuthModalView>) {
      state.view = action.payload;
    },
    closeAuthModal(state) {
      state.open = false;
      state.next = null;
      state.reason = null;
    },
  },
});

export const { openAuthModal, setAuthModalView, closeAuthModal } = authModalSlice.actions;
export default authModalSlice.reducer;
