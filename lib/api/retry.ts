/**
 * When a failed request is safe to send again. No imports on purpose, so it can be unit-tested
 * with plain Node.
 */

/** Wait before the first and the second automatic retry. */
export const RETRY_DELAYS_MS = [1000, 3000];

/** No answer at all, or a gateway that could not reach the API: worth trying again later. */
export function isTransientFailure(status: number | undefined): boolean {
  return !status || status === 502 || status === 503 || status === 504;
}

/**
 * How long to wait before sending the request again, or null to give up. Only reads are repeated:
 * repeating a write could place an order or add a cart line twice.
 * `attempt` is the number of retries already made.
 */
export function retryDelayMs({ method, status, code, attempt }: {
  method?: string;
  status?: number;
  code?: string;
  attempt: number;
}): number | null {
  if (!['get', 'head'].includes((method ?? 'get').toLowerCase())) return null;
  if (code === 'ERR_CANCELED' || !isTransientFailure(status)) return null;
  return RETRY_DELAYS_MS[attempt] ?? null;
}
