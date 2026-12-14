import { installDataLayerDebug } from "@/lib/analytics";
import { ensurePostHogInitialized } from "@/lib/posthog-client";
import { scheduleOnInteractionOrIdle } from "@/lib/deferred-trigger";

if (process.env.NODE_ENV !== "development" && typeof window !== "undefined") {
  scheduleOnInteractionOrIdle(() => {
    void ensurePostHogInitialized();
  });
}

// Runs before the app renders, so the first pushes are printed too.
if (process.env.NODE_ENV !== "production") {
  installDataLayerDebug();
}
