// Operator insight (Isaly App Foundation, "AI usage and quotas"): one `ai_call` event per AI call
// and one `ai_quota_denied` per call refused before it was sent, to Isaly's Analytics Hub (same
// endpoint and key as routes/api/public/track.ts). Only the feature, the model, categorical
// outcomes and counts: never a key, a prompt, an answer or a user.

export const ANALYTICS_HUB_EVENTS_URL = "https://feedback.isaly.se/api/public/v1/analytics/events";

export type AiTelemetryEvent = {
  eventName: "ai_call" | "ai_quota_denied";
  properties: Record<string, string | number | boolean | null>;
};
export type AiTelemetrySend = (event: AiTelemetryEvent) => Promise<void>;

type WaitUntil = (promise: Promise<unknown>) => void;

// Vercel's per-request context, the one @vercel/functions' waitUntil() reads. With it the event is
// sent after the response, so it never delays the feature. Absent elsewhere: then it is awaited.
function vercelWaitUntil(): WaitUntil | null {
  const store = (globalThis as Record<symbol, unknown>)[Symbol.for("@vercel/request-context")] as
    { get?: () => { waitUntil?: WaitUntil } | undefined } | undefined;
  return store?.get?.()?.waitUntil ?? null;
}

export const sendAiTelemetry: AiTelemetrySend = async (event) => {
  const key = process.env.ANALYTICS_HUB_API_KEY;
  // Not configured (local development, tests): telemetry is off.
  if (!key) return;
  const waitUntil = vercelWaitUntil();
  const sent = fetch(ANALYTICS_HUB_EVENTS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "User-Agent": "StudyBuddyPlanner-Analytics/1.0",
    },
    body: JSON.stringify({
      events: [
        {
          eventName: event.eventName,
          externalUserId: null,
          // The Hub needs a session; server events share one and never mix with visitors'.
          sessionId: "server:ai-gateway",
          occurredAt: new Date().toISOString(),
          properties: { ...event.properties, source: "server" },
        },
      ],
    }),
    signal: AbortSignal.timeout(waitUntil ? 10_000 : 3_000),
  }).then(
    (res) => {
      if (!res.ok) console.warn(`[ai-telemetry] hub responded ${res.status}`);
    },
    // Telemetry must never break an AI feature.
    () => console.warn("[ai-telemetry] hub unreachable"),
  );
  if (waitUntil) waitUntil(sent);
  else await sent;
};
