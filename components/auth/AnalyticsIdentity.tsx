'use client';

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchUserProfile } from '@/store/slices/authSlice';
import { identityStep } from '@/lib/analytics-identity';
import { pushDataLayer } from '@/lib/analytics';
import posthog from '@/lib/posthog-client';

const STORAGE_KEY = 'analytics_user_id';

/**
 * Keeps GA4 (through the data layer) and PostHog on the shopper's account id, the same one the
 * mobile app sends, and forgets it on sign-out.
 */
export default function AnalyticsIdentity() {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const userId = useAppSelector((state) => state.auth.user?.id);

  useEffect(() => {
    const step = identityStep({ isAuthenticated, userId, storedId: localStorage.getItem(STORAGE_KEY) });
    if (step.type === 'fetch') {
      dispatch(fetchUserProfile());
    } else if (step.type === 'identify') {
      localStorage.setItem(STORAGE_KEY, step.id);
      posthog.identify(step.id);
      pushDataLayer({ event: 'set_user_id', user_id: step.id });
    } else if (step.type === 'reset') {
      localStorage.removeItem(STORAGE_KEY);
      posthog.reset();
      pushDataLayer({ event: 'set_user_id', user_id: null });
    }
  }, [dispatch, isAuthenticated, userId]);

  return null;
}
