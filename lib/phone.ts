/**
 * Egyptian mobile numbers, as people really type them.
 *
 * Shoppers on an Arabic keyboard type Arabic-Indic digits (٠١٠…), and many paste the
 * international form (+20 10…, 0020 10…, 2010…). Rejecting those makes people reformat a
 * number that is perfectly valid, so everything is normalised to the local 01XXXXXXXXX form
 * before it is validated or sent to the API.
 */

/** Local format: 010 / 011 / 012 / 015 followed by 8 digits (11 digits in total). */
const EG_MOBILE = /^01[0125]\d{8}$/;

/** Converts Arabic-Indic (٠-٩) and Eastern Arabic-Indic (۰-۹) digits to ASCII 0-9. */
export function toAsciiDigits(value: string): string {
  return value.replace(/[٠-٩۰-۹]/g, (ch) => {
    const code = ch.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
}

/**
 * Returns the number in local form (01XXXXXXXXX) when it is recognisable. Anything else comes
 * back cleaned of spaces and punctuation but otherwise unchanged, so validation can reject it.
 */
export function normalizeEgyptianMobile(input: string): string {
  let s = toAsciiDigits(input).replace(/[\s\-().]/g, '');

  if (s.startsWith('+')) s = s.slice(1);
  else if (s.startsWith('00')) s = s.slice(2);

  // Country code: 20 + 10 digits -> 0 + 10 digits.
  if (s.startsWith('20') && s.length === 12) return `0${s.slice(2)}`;
  // Typed without the leading zero: 1012345678.
  if (s.length === 10 && s.startsWith('1')) return `0${s}`;

  return s;
}

export function isValidEgyptianMobile(input: string): boolean {
  return EG_MOBILE.test(normalizeEgyptianMobile(input));
}
