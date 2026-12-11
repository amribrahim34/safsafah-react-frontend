/**
 * Helpers for reading JSON that has not been validated yet (backend responses before a
 * normalizer turns them into typed models). Everything is `unknown` until a helper coerces it.
 */

export type RawRecord = Record<string, unknown>;

export function isRecord(value: unknown): value is RawRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const toSnakeCase = (key: string) => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

/**
 * Reads a field the backend may send as camelCase or snake_case: `field(raw, 'nameEn')` checks
 * `nameEn`, then `name_en`.
 */
export function field(raw: unknown, key: string): unknown {
  if (!isRecord(raw)) return undefined;
  return raw[key] ?? raw[toSnakeCase(key)];
}

/** `String(value ?? '')`: missing becomes an empty string instead of "undefined". */
export function text(value: unknown): string {
  return String(value ?? '');
}

/** Trimmed string, or `null` when it is missing, not a string, or blank. */
export function textOrNull(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/** Only the entries of an array that are objects. Anything else (null, strings) is dropped. */
export function records(value: unknown): RawRecord[] {
  return Array.isArray(value) ? value.filter(isRecord) : [];
}
