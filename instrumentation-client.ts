import { ensurePostHogInitialized } from "@/lib/posthog-client";
import { scheduleOnInteractionOrIdle } from "@/lib/deferred-trigger";

if (process.env.NODE_ENV !== "development" && typeof window !== "undefined") {
  scheduleOnInteractionOrIdle(() => {
    void ensurePostHogInitialized();
  });
}
