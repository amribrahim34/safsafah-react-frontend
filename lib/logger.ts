/**
 * One place for diagnostic output, so it can be silenced or forwarded later without hunting
 * through the code. `debug` is development only; `warn` and `error` always reach the console.
 */
const isDev = process.env.NODE_ENV === 'development';

export const logger = {
  debug: (...args: unknown[]) => {
    if (isDev) console.debug(...args);
  },
  warn: (...args: unknown[]) => console.warn(...args),
  error: (...args: unknown[]) => console.error(...args),
};
