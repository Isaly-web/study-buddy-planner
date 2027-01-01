// The one entry for AI requests (Isaly App Foundation, "AI usage and quotas"). Nothing else in the
// app contacts an AI provider. Text goes directly to Anthropic (Claude), read-aloud to OpenAI.
//
// For each call:
//  1. the model is picked from the environment (feature, then shared, then the default here),
//  2. reserve_ai_call() takes a place in the person's monthly allowance and in the app's global
//     budget in one atomic step. Refused, or impossible to check: nothing is sent (fail closed),
//  3. the request is sent with a time limit. Only a provider answer that means "briefly
//     unavailable" is sent once more, as the same call, inside the same limit and with its own
//     place in the global budget,
//  4. the outcome is recorded in ai_usage with the model that answered and the provider's own token
//     counts. Only succeeded calls count against the allowance.
// Never logged or stored: the key, the prompt, the answer or provider error text.
import { randomUUID } from "node:crypto";
import { createAnthropic } from "@ai-sdk/anthropic";
import {
  aiModelPrice,
  estimateAiCostUsd,
  isModelName,
  isRetiredModel,
} from "@isaly/app-foundation/ai";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  APICallError,
  NoObjectGeneratedError,
  generateObject,
  type LanguageModelUsage,
  type ModelMessage,
} from "ai";
import type { z } from "zod";
import { AiError, type AiErrorCode } from "@/lib/ai-errors";
import { AI_MONTHLY_QUOTA, aiTierFor, type AiFeature } from "@/lib/ai-plan";
import { sendAiTelemetry, type AiTelemetrySend } from "@/lib/ai-telemetry.server";

type Env = Record<string, string | undefined>;
type Provider = "ANTHROPIC" | "OPENAI";

const DEFAULT_MODEL: Record<Provider, string> = {
  ANTHROPIC: "claude-haiku-4-5-20251001",
  OPENAI: "gpt-4o-mini-tts",
};

const DAILY_LIMIT_DEFAULT = 500;
const PER_MINUTE_LIMIT_DEFAULT = 30;
export const AI_TIMEOUT_MS = 90_000;
const RETRY_DELAY_MS = 1_500;
const RETRY_MIN_REMAINING_MS = 5_000;
const RETRYABLE_STATUSES = new Set([500, 502, 503, 504, 529]);

/** `<PROVIDER>_MODEL_<FEATURE>`, then `<PROVIDER>_MODEL`, then the default. A value that is not a
 * model name or names a retired model is skipped and logged by setting name only. */
export function aiModelFor(provider: Provider, feature: AiFeature, env: Env = process.env): string {
  for (const name of [`${provider}_MODEL_${feature.toUpperCase()}`, `${provider}_MODEL`]) {
    const value = env[name]?.trim();
    if (!value) continue;
    if (isModelName(value) && !isRetiredModel(value)) return value;
    console.error(`[ai-gateway] ${name} is not a usable model name; ignoring it`);
  }
  return DEFAULT_MODEL[provider];
}

/** A whole number >= 0; 0 switches AI off. Anything else is the default. */
function limitFrom(raw: string | undefined, fallback: number): number {
  if (!raw?.trim()) return fallback;
  const n = Number(raw);
  return Number.isInteger(n) && n >= 0 ? n : fallback;
}

export function aiLimits(env: Env = process.env) {
  return {
    daily: limitFrom(env.AI_DAILY_REQUEST_LIMIT, DAILY_LIMIT_DEFAULT),
    perMinute: limitFrom(env.AI_REQUESTS_PER_MINUTE_LIMIT, PER_MINUTE_LIMIT_DEFAULT),
  };
}

/** Token counts as the provider reported them. outputTokens excludes reasoning. */
export type AiTokens = {
  inputTokens: number | null;
  outputTokens: number | null;
  reasoningTokens: number | null;
  totalTokens: number | null;
};
const NO_TOKENS: AiTokens = {
  inputTokens: null,
  outputTokens: null,
  reasoningTokens: null,
  totalTokens: null,
};

/** A provider answer that is not a usable result. `status` is its HTTP status, if any. */
export class ProviderError extends Error {
  constructor(
    readonly reason: string,
    readonly status: number | null = null,
    readonly tokens: AiTokens = NO_TOKENS,
  ) {
    super(reason);
  }
}

export type AiAnswer<T> = { value: T; model?: string; tokens?: AiTokens };

export type AiGatewayDeps = {
  env?: Env;
  getAdmin?: () => Promise<SupabaseClient>;
  telemetry?: AiTelemetrySend;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
};

async function defaultAdmin(): Promise<SupabaseClient> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // The generated types do not include the server-only AI objects.
  return supabaseAdmin as unknown as SupabaseClient;
}

/** The outcome of a call whose answer is still arriving (read-aloud streams). */
export type AiFinish = (outcome: {
  ok: boolean;
  reason?: string;
  tokens?: AiTokens;
}) => Promise<void>;

/** Reserves, sends (with at most one resend) and hands over the answer. The caller must call
 * `finish` once; runAiCall() below does it for answers that arrive whole. */
export async function startAiCall<T>(
  opts: {
    userId: string;
    feature: AiFeature;
    model: string;
    timeoutMs?: number;
    send: (signal: AbortSignal) => Promise<AiAnswer<T>>;
  },
  deps: AiGatewayDeps = {},
): Promise<{ answer: AiAnswer<T>; finish: AiFinish }> {
  const { userId, feature } = opts;
  const now = deps.now ?? Date.now;
  const telemetry = deps.telemetry ?? sendAiTelemetry;
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const limits = aiLimits(deps.env);
  const tier = aiTierFor(userId);
  const limit = AI_MONTHLY_QUOTA[tier][feature];
  const requestId = randomUUID();

  const deny = async (why: string, code: AiErrorCode): Promise<never> => {
    await telemetry({ eventName: "ai_quota_denied", properties: { feature, tier, why } });
    throw new AiError(code);
  };

  // A limit of 0 is not a used-up allowance: the person must not be told to wait for next month.
  if (limit <= 0) return deny("not_in_plan", "not_in_plan");

  let admin: SupabaseClient;
  let result: unknown;
  try {
    admin = await (deps.getAdmin ?? defaultAdmin)();
    const { data, error } = await admin.rpc("reserve_ai_call", {
      p_request_id: requestId,
      p_user_id: userId,
      p_feature: feature,
      p_tier: tier,
      p_limit: limit,
      p_daily_limit: limits.daily,
      p_per_minute_limit: limits.perMinute,
    });
    if (error) throw new Error(error.code);
    result = (data as { result?: unknown } | null)?.result;
  } catch {
    console.error(`[ai-gateway] could not reserve a ${feature} call; nothing sent`);
    return deny("unreadable", "unavailable");
  }
  if (result === "used_up") return deny("used_up", "used_up");
  if (result === "minute") return deny("minute", "busy");
  if (result === "daily") return deny("daily", "unavailable");
  if (result !== "ok") return deny("unreadable", "unavailable");

  const started = now();
  const timeoutMs = opts.timeoutMs ?? AI_TIMEOUT_MS;
  const signal = AbortSignal.timeout(timeoutMs);
  let attempts = 0;
  let model = opts.model;
  let finished = false;

  const record = async (ok: boolean, reason: string | null, status: number | null, t: AiTokens) => {
    if (finished) return;
    finished = true;
    const { error } = await admin
      .from("ai_usage")
      .update({
        status: ok ? "succeeded" : "failed",
        model: model.slice(0, 64),
        attempts,
        input_tokens: t.inputTokens,
        output_tokens: t.outputTokens,
        reasoning_tokens: t.reasoningTokens,
        total_tokens: t.totalTokens,
        error_reason: reason?.slice(0, 64) ?? null,
        finished_at: new Date().toISOString(),
      })
      .eq("request_id", requestId)
      .eq("status", "reserved");
    // The reservation then expires by itself and stops counting.
    if (error) console.error(`[ai-gateway] could not record the outcome of a ${feature} call`);
    const costUsd = estimateAiCostUsd(model, {
      inputTokens: t.inputTokens,
      outputTokens: t.outputTokens,
      thinkingTokens: t.reasoningTokens,
    });
    await telemetry({
      eventName: "ai_call",
      properties: {
        feature,
        tier,
        model,
        ok,
        reason,
        http_status: status,
        attempts,
        latency_ms: now() - started,
        input_tokens: t.inputTokens,
        output_tokens: t.outputTokens,
        thinking_tokens: t.reasoningTokens,
        total_tokens: t.totalTokens,
        estimated_cost_usd: costUsd,
        price_confirmed: costUsd === null ? null : (aiModelPrice(model)?.confirmed ?? false),
      },
    });
  };

  for (;;) {
    attempts += 1;
    try {
      const answer = await opts.send(signal);
      if (answer.model) model = answer.model;
      return {
        answer,
        finish: ({ ok, reason, tokens }) =>
          record(ok, ok ? null : (reason ?? "error"), null, tokens ?? answer.tokens ?? NO_TOKENS),
      };
    } catch (err) {
      const failure = toProviderError(err, signal);
      const remaining = timeoutMs - (now() - started) - RETRY_DELAY_MS;
      const retry =
        attempts === 1 &&
        failure.status !== null &&
        RETRYABLE_STATUSES.has(failure.status) &&
        remaining >= RETRY_MIN_REMAINING_MS &&
        (await reserveResend(admin, feature, limits));
      if (!retry) {
        console.error(`[ai-gateway] ${feature} failed: ${failure.reason}`);
        await record(false, failure.reason, failure.status, failure.tokens);
        throw new AiError(failure.reason === "invalid_response" ? "unreadable" : "failed");
      }
      await sleep(RETRY_DELAY_MS);
    }
  }
}

async function reserveResend(
  admin: SupabaseClient,
  feature: AiFeature,
  limits: { daily: number; perMinute: number },
): Promise<boolean> {
  try {
    const { data, error } = await admin.rpc("reserve_ai_request", {
      p_feature: feature,
      p_daily_limit: limits.daily,
      p_per_minute_limit: limits.perMinute,
    });
    return !error && data === "ok";
  } catch {
    return false;
  }
}

/** Short categorical reasons only; the provider's own text is dropped here. */
function toProviderError(err: unknown, signal: AbortSignal): ProviderError {
  if (err instanceof ProviderError) return err;
  if (NoObjectGeneratedError.isInstance(err)) {
    return new ProviderError("invalid_response", null, tokensFrom(err.usage));
  }
  if (signal.aborted) return new ProviderError("timeout");
  if (APICallError.isInstance(err) && err.statusCode) {
    return new ProviderError(`http_${err.statusCode}`, err.statusCode);
  }
  return new ProviderError("network");
}

export function tokensFrom(usage: LanguageModelUsage | undefined): AiTokens {
  if (!usage) return NO_TOKENS;
  const reasoning = usage.outputTokenDetails?.reasoningTokens ?? null;
  return {
    inputTokens: usage.inputTokens ?? null,
    outputTokens:
      usage.outputTokens === undefined ? null : Math.max(0, usage.outputTokens - (reasoning ?? 0)),
    reasoningTokens: reasoning,
    totalTokens: usage.totalTokens ?? null,
  };
}

export async function runAiCall<T>(
  opts: Parameters<typeof startAiCall<T>>[0],
  deps: AiGatewayDeps = {},
): Promise<T> {
  const { answer, finish } = await startAiCall(opts, deps);
  await finish({ ok: true });
  return answer.value;
}

/** Structured text from Claude: the entry for every text feature. */
export async function generateAiObject<S extends z.ZodTypeAny>(opts: {
  userId: string;
  feature: AiFeature;
  schema: S;
  prompt: string | ModelMessage[];
}): Promise<z.infer<S>> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("[ai-gateway] ANTHROPIC_API_KEY is not configured");
    throw new AiError("unavailable");
  }
  const model = aiModelFor("ANTHROPIC", opts.feature);
  return runAiCall<z.infer<S>>({
    userId: opts.userId,
    feature: opts.feature,
    model,
    send: async (signal) => {
      const res = await generateObject({
        model: createAnthropic({ apiKey })(model),
        schema: opts.schema,
        prompt: opts.prompt,
        // Resending is decided above, never by the SDK.
        maxRetries: 0,
        abortSignal: signal,
      });
      return {
        value: res.object as z.infer<S>,
        model: res.response.modelId,
        tokens: tokensFrom(res.usage),
      };
    },
  });
}

const HAS_AUDIO = '"speech.audio.delta"';

/** Read-aloud from OpenAI as server-sent events. The call is finished when the stream ends: it
 * succeeded if the provider completed it, or if the listener left after audio had arrived. */
export async function streamAiSpeech(
  opts: { userId: string; text: string; voice: string },
  deps: AiGatewayDeps & { fetch?: typeof fetch } = {},
): Promise<ReadableStream<Uint8Array>> {
  const env = deps.env ?? process.env;
  const apiKey = env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error("[ai-gateway] OPENAI_API_KEY is not configured");
    throw new AiError("unavailable");
  }
  const model = aiModelFor("OPENAI", "lesson_audio", env);
  const { answer, finish } = await startAiCall<ReadableStream<Uint8Array>>(
    {
      userId: opts.userId,
      feature: "lesson_audio",
      model,
      send: async (signal) => {
        const res = await (deps.fetch ?? fetch)("https://api.openai.com/v1/audio/speech", {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model,
            input: opts.text,
            voice: opts.voice,
            stream_format: "sse",
            response_format: "pcm",
          }),
          signal,
        });
        if (!res.ok || !res.body) {
          await res.body?.cancel().catch(() => {});
          throw new ProviderError(`http_${res.status}`, res.status);
        }
        return { value: res.body };
      },
    },
    deps,
  );

  const reader = answer.value.getReader();
  const decoder = new TextDecoder();
  let heard = false;
  let line = "";
  let tokens: AiTokens | undefined;
  const read = (chunk: Uint8Array) => {
    const lines = (line + decoder.decode(chunk, { stream: true })).split("\n");
    line = lines.pop() ?? "";
    for (const l of lines) {
      if (l.includes(HAS_AUDIO)) heard = true;
      else if (l.startsWith("data:") && l.includes('"speech.audio.done"')) tokens = speechTokens(l);
    }
  };
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { value, done } = await reader.read();
        if (done) {
          await finish({ ok: heard, reason: "invalid_response", tokens });
          controller.close();
          return;
        }
        read(value);
        controller.enqueue(value);
      } catch (err) {
        await finish({ ok: false, reason: "interrupted" });
        controller.error(err);
      }
    },
    async cancel() {
      await reader.cancel().catch(() => {});
      await finish({ ok: heard, reason: "cancelled", tokens });
    },
  });
}

function speechTokens(line: string): AiTokens | undefined {
  try {
    const usage = (JSON.parse(line.slice(5)) as { usage?: Record<string, unknown> }).usage;
    const n = (v: unknown) => (typeof v === "number" ? v : null);
    return {
      inputTokens: n(usage?.input_tokens),
      outputTokens: n(usage?.output_tokens),
      reasoningTokens: null,
      totalTokens: n(usage?.total_tokens),
    };
  } catch {
    return undefined;
  }
}
