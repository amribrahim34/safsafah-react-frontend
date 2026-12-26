import type { PostHog } from "posthog-js";
import { dropInAppBrowserNoise } from "@/lib/posthog-filters";

type BufferedMethod = "capture" | "identify" | "captureException" | "reset";

interface PostHogClientState {
  instance: PostHog | null;
  initPromise: Promise<PostHog | null> | null;
  initialized: boolean;
  queue: Array<[BufferedMethod, unknown[]]>;
}

const GLOBAL_KEY = "__safsafahPostHogState";

function getState(): PostHogClientState {
  const g = globalThis as typeof globalThis & {
    [GLOBAL_KEY]?: PostHogClientState;
  };
  if (!g[GLOBAL_KEY]) {
    g[GLOBAL_KEY] = {
      instance: null,
      initPromise: null,
      initialized: false,
      queue: [],
    };
  }
  return g[GLOBAL_KEY];
}

/**
 * Dynamically loads and initializes `posthog-js` once in non-development
 * browser environments, then flushes any buffered telemetry calls.
 */
export function ensurePostHogInitialized(): Promise<PostHog | null> {
  if (process.env.NODE_ENV === "development" || typeof window === "undefined") {
    return Promise.resolve(null);
  }

  const state = getState();
  if (state.initPromise) {
    return state.initPromise;
  }

  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) {
    return Promise.resolve(null);
  }

  state.initPromise = import("posthog-js")
    .then(({ default: ph }) => {
      state.instance = ph;
      if (!state.initialized) {
        state.initialized = true;
        ph.init(key, {
          api_host: "/ingest",
          ui_host: "https://us.posthog.com",
          defaults: "2026-01-30",
          capture_exceptions: true,
          before_send: dropInAppBrowserNoise,
          disable_surveys: true,
          disable_product_tours: true,
          disable_conversations: true,
        });
      }

      for (const [method, args] of state.queue.splice(0)) {
        (ph[method] as (...fnArgs: unknown[]) => unknown)(...args);
      }

      return ph;
    })
    .catch(() => {
      state.initPromise = null;
      return null;
    });

  return state.initPromise;
}

function invokeOrQueue(method: BufferedMethod, args: unknown[]): void {
  if (process.env.NODE_ENV === "development" || typeof window === "undefined") {
    return;
  }

  const state = getState();
  if (state.instance && state.initialized) {
    (state.instance[method] as (...fnArgs: unknown[]) => unknown)(...args);
    return;
  }

  state.queue.push([method, args]);
  void ensurePostHogInitialized();
}

export const posthog = {
  capture: (...args: Parameters<PostHog["capture"]>) => {
    invokeOrQueue("capture", args);
  },
  identify: (...args: Parameters<PostHog["identify"]>) => {
    invokeOrQueue("identify", args);
  },
  captureException: (...args: Parameters<PostHog["captureException"]>) => {
    invokeOrQueue("captureException", args);
  },
  reset: (...args: Parameters<PostHog["reset"]>) => {
    invokeOrQueue("reset", args);
  },
};

export default posthog;
