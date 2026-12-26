import { installDataLayerDebug } from "@/lib/analytics";
import { navigationProgress } from "@/lib/navigation-progress";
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

// Called as soon as a link is tapped or the router is asked to move, before any request is made.
export function onRouterTransitionStart(url: string) {
  navigationProgress.start(url, window.location.href);
}
