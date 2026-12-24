export interface StockAlertInput {
  email?: string;
  mobile?: string;
}

/** What "notify me" sends: trimmed, with empty fields left out. */
export function stockAlertBody({ email, mobile }: StockAlertInput): StockAlertInput {
  const cleanEmail = email?.trim().toLowerCase();
  const cleanMobile = mobile?.trim();

  return {
    ...(cleanEmail ? { email: cleanEmail } : {}),
    ...(cleanMobile ? { mobile: cleanMobile } : {}),
  };
}

/** Why the API refused: the product is back already, a field is wrong, or something else. */
export function stockAlertRefusal(errors?: Record<string, unknown>): 'available' | 'fields' | 'failed' {
  if (errors?.product) return 'available';
  return errors?.email || errors?.mobile ? 'fields' : 'failed';
}
