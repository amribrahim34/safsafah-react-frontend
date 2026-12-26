/** Pure helpers for the gift pages: no React or browser imports, so they are unit tested in Node. */

/** The box page as reached from a gift page: who it is for, and the way back. No campaign parameters. */
export function giftBoxHref(boxSlug: string, recipient: string, pageSlug: string): string {
  return `/ar/boxes/${boxSlug}?${new URLSearchParams({ for: recipient, from: pageSlug })}`;
}

/** The value only if it is one of the known ones: whatever else a link carries is ignored. */
export function knownValue<T extends string>(value: unknown, known: ReadonlyArray<T>): T | null {
  return typeof value === 'string' && (known as ReadonlyArray<string>).includes(value) ? (value as T) : null;
}
