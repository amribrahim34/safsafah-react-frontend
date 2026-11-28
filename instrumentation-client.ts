import posthog from "posthog-js";

type QueuedMethod = "capture" | "identify" | "captureException" | "reset";

if (process.env.NODE_ENV !== "development" && typeof window !== "undefined") {
  const queuedCalls: Array<[QueuedMethod, unknown[]]> = [];
  const methodsToBuffer: QueuedMethod[] = [
    "capture",
    "identify",
    "captureException",
    "reset",
  ];
  const originals = new Map<QueuedMethod, (...args: unknown[]) => unknown>();
  const posthogRecord = posthog as unknown as Record<
    QueuedMethod,
    (...args: unknown[]) => unknown
  >;
  let initialized = false;

  // Buffer early calls made during hydration before deferred initialization runs.
  for (const method of methodsToBuffer) {
    originals.set(method, posthogRecord[method].bind(posthog));
    posthogRecord[method] = (...args: unknown[]) => {
      queuedCalls.push([method, args]);
      return undefined;
    };
  }

  const initPostHog = () => {
    if (initialized) return;
    initialized = true;

    for (const [method, originalFn] of originals) {
      posthogRecord[method] = originalFn;
    }

    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
      api_host: "/ingest",
      ui_host: "https://us.posthog.com",
      defaults: "2026-01-30",
      capture_exceptions: true,
    });

    for (const [method, args] of queuedCalls.splice(0)) {
      posthogRecord[method](...args);
    }
  };

  const scheduleAfterPaint = () => {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(initPostHog, { timeout: 2500 });
    } else {
      window.requestAnimationFrame(() => {
        window.setTimeout(initPostHog, 0);
      });
    }
  };

  if (document.readyState === "complete") {
    scheduleAfterPaint();
  } else {
    window.addEventListener("load", scheduleAfterPaint, { once: true });
  }

  // Ensure buffered events flush if the user leaves before idle initialization.
  window.addEventListener("pagehide", initPostHog, { once: true });
}
