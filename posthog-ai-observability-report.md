# PostHog AI Observability setup

## Outcome

The project has no vendor LLM SDK in `package.json` and no model-generation call site in its Node source. I selected the **manual-capture** AI Observability integration because it is the appropriate path when calls are made through an unrecognized or externally managed provider.

The integration is **prepared but not runtime-verified**: there is currently no LLM request in this repository to instrument or trigger.

## Changes made

- Added `lib/posthog-ai.ts`, a server-side helper that captures completed LLM calls as `$ai_generation` events with:
  - a required per-turn `$ai_trace_id`;
  - a conversation-scoped `$ai_session_id` (or `null` for one-shot work);
  - model, provider, messages, token counts, latency, and streaming metadata;
  - an optional stable authenticated `distinctId`; anonymous calls use an anonymous sentinel rather than user-entered data.
- Reused the existing `posthog-node` dependency (`^5.29.2`); no dependency or lockfile changes were needed.
- Configured the existing `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST` variables in `.env.local` for the supplied PostHog project.
- Added `.posthog-wizard-cache/.posthog-ai.json` to record the manual integration entry point.

No existing PostHog initialization, identification, capture calls, or dashboards were modified.

## Connect an LLM call

When a server-side model call is added, import `captureAiGeneration` from `lib/posthog-ai.ts` and invoke it immediately after each completed provider response. Use one new `traceId` per user turn and reuse that ID for every model call in the same turn. Reuse the same `sessionId` across turns in one conversation, and pass `null` for a one-shot workload.

Pass a stable authenticated user ID as `distinctId` when one is available; do not pass email addresses, names, or other user-entered personal data. The project currently has no AI tool registration or dispatch loop, so no `$ai_span` events were added.

## Verification

`npm run build` completed successfully, including TypeScript validation.

After connecting a real LLM request, trigger one turn and open **AI Observability → Traces** in PostHog. Verify that:

1. one generation appears for each model call;
2. calls from the same turn share one trace;
3. a second turn in the same conversation appears under the same session;
4. the model and provider match the provider response.

Runtime trace verification remains pending until the project contains an LLM request that calls the helper.

## Privacy mode

The manual helper currently sends `$ai_input` and `$ai_output_choices`, so prompts and completions are captured. Manual capture does not gain automatic redaction from an SDK-wide `privacyMode` setting. Before capturing sensitive prompts or responses, remove or redact those fields in `lib/posthog-ai.ts` (or before calling the helper).

This affects newly captured manual events only; it does not alter already stored events or arbitrary custom properties. Review [AI Observability privacy mode](https://posthog.com/docs/ai-observability/privacy-mode) before changing the payload.
