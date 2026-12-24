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
