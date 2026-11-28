const INTERACTION_EVENTS: ReadonlyArray<keyof WindowEventMap> = [
  'pointerdown',
  'pointermove',
  'keydown',
  'touchstart',
  'scroll',
  'wheel',
];

/**
 * Runs `callback` once upon the first user interaction event or after
 * `fallbackDelayMs` following `window.load` (whichever happens first).
 * Returns a cleanup function that cancels pending listeners and timers.
 */
export function scheduleOnInteractionOrIdle(
  callback: () => void,
  fallbackDelayMs = 6500
): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  let triggered = false;
  let fallbackTimer: number | undefined;

  const cleanup = () => {
    if (fallbackTimer !== undefined) {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = undefined;
    }
    for (const ev of INTERACTION_EVENTS) {
      window.removeEventListener(ev, trigger);
    }
    window.removeEventListener('load', scheduleFallback);
  };

  const trigger = () => {
    if (triggered) return;
    triggered = true;
    cleanup();
    callback();
  };

  const scheduleFallback = () => {
    fallbackTimer = window.setTimeout(trigger, fallbackDelayMs);
  };

  for (const ev of INTERACTION_EVENTS) {
    window.addEventListener(ev, trigger, { once: true, passive: true });
  }

  if (document.readyState === 'complete') {
    scheduleFallback();
  } else {
    window.addEventListener('load', scheduleFallback, { once: true });
  }

  return cleanup;
}
