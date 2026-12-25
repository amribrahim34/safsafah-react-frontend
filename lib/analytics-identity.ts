/** What to tell analytics about who the shopper is. Only the account id, never personal data. */
export type IdentityStep =
  | { type: 'identify'; id: string }
  | { type: 'fetch' }
  | { type: 'reset' }
  | { type: 'none' };

export function identityStep({
  isAuthenticated,
  userId,
  storedId,
}: {
  isAuthenticated: boolean;
  userId: string | null | undefined;
  storedId: string | null;
}): IdentityStep {
  if (!isAuthenticated) return storedId ? { type: 'reset' } : { type: 'none' };
  const id = userId || storedId;
  return id ? { type: 'identify', id } : { type: 'fetch' };
}
