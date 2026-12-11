import { logger } from '@/lib/logger';
import { PostHog } from "posthog-node";

export type AiMessage = {
  role: "assistant" | "system" | "user";
  content: unknown;
};

export type AiGeneration = {
  /** A stable authenticated user id. Omit this when the request is anonymous. */
  distinctId?: string;
  /** One id for every turn in the same conversation; use null for one-shot work. */
  sessionId: string | null;
  /** A new id for this turn, shared by every model call made during the turn. */
  traceId: string;
  model: string;
  provider: string;
  input: AiMessage[];
  outputChoices: AiMessage[];
  inputTokens?: number;
  outputTokens?: number;
  latencySeconds?: number;
  stream?: boolean;
};

const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST;

if ((!posthogKey || !posthogHost) && process.env.NODE_ENV !== "production") {
  const missingVariable = posthogKey
    ? "NEXT_PUBLIC_POSTHOG_HOST"
    : "NEXT_PUBLIC_POSTHOG_KEY";

  logger.warn(
    `${missingVariable} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missingVariable} is configured`,
  );
}

const posthogAiClient =
  posthogKey && posthogHost
    ? new PostHog(posthogKey, {
        host: posthogHost,
      })
    : null;

/**
 * Capture one completed LLM call. Call this immediately after the provider
 * response is available, reusing the same traceId for all calls in one turn.
 */
export function captureAiGeneration(generation: AiGeneration): void {
  if (!posthogAiClient) return;

  posthogAiClient.capture({
    distinctId: generation.distinctId ?? "anonymous",
    event: "$ai_generation",
    properties: {
      $ai_trace_id: generation.traceId,
      $ai_session_id: generation.sessionId,
      $ai_model: generation.model,
      $ai_provider: generation.provider,
      $ai_input: generation.input,
      $ai_output_choices: generation.outputChoices,
      $ai_input_tokens: generation.inputTokens,
      $ai_output_tokens: generation.outputTokens,
      $ai_latency: generation.latencySeconds,
      $ai_stream: generation.stream,
    },
  });
}
