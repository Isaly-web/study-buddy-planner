import type { SupabaseClient } from "@supabase/supabase-js";
import { APICallError } from "ai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ProviderError,
  aiLimits,
  aiModelFor,
  runAiCall,
  streamAiSpeech,
  tokensFrom,
  type AiAnswer,
} from "./ai-gateway.server";
import { AI_MONTHLY_QUOTA } from "./ai-plan";
import type { AiTelemetryEvent } from "./ai-telemetry.server";

const SECRET = "provider detail: user wrote hello";
const TOKENS = { inputTokens: 10, outputTokens: 5, reasoningTokens: 2, totalTokens: 17 };

function setup(reserve: unknown = { result: "ok", used: 1 }, resend: unknown = "ok") {
  const rpc = vi.fn(async (name: string, _args: Record<string, unknown>) => {
    const data = name === "reserve_ai_call" ? reserve : resend;
    return data instanceof Error ? { data: null, error: { code: "42883" } } : { data, error: null };
  });
  const rows: Array<Record<string, unknown>> = [];
  const events: AiTelemetryEvent[] = [];
  const query = { eq: () => query, then: (ok: (v: unknown) => void) => ok({ error: null }) };
  const admin = {
    rpc,
    from: () => ({
      update: (row: Record<string, unknown>) => {
        rows.push(row);
        return query;
      },
    }),
  } as unknown as SupabaseClient;
  const deps = {
    env: {} as Record<string, string | undefined>,
    getAdmin: async () => admin,
    telemetry: async (e: AiTelemetryEvent) => void events.push(e),
    sleep: async () => {},
  };
  return { rpc, rows, events, deps };
}

const call = (
  s: ReturnType<typeof setup>,
  send: () => Promise<AiAnswer<string>>,
  timeoutMs?: number,
) => runAiCall({ userId: "u1", feature: "tutor", model: "model-a", send, timeoutMs }, s.deps);

const providerDown = (statusCode: number) =>
  new APICallError({ message: SECRET, url: "https://x", requestBodyValues: {}, statusCode });

let logged: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  expect(JSON.stringify(logged.mock.calls)).not.toContain(SECRET);
  vi.restoreAllMocks();
});

describe("runAiCall", () => {
  it("reserves with the plan's limit, then records the model that answered and its tokens", async () => {
    const s = setup();
    const value = await call(s, async () => ({ value: "hi", model: "model-b", tokens: TOKENS }));
    expect(value).toBe("hi");
    expect(s.rpc.mock.calls[0]![1]).toMatchObject({
      p_user_id: "u1",
      p_feature: "tutor",
      p_tier: "beta",
      p_limit: AI_MONTHLY_QUOTA.beta.tutor,
      p_daily_limit: 500,
      p_per_minute_limit: 30,
    });
    expect(s.rows).toHaveLength(1);
    expect(s.rows[0]).toMatchObject({
      status: "succeeded",
      model: "model-b",
      attempts: 1,
      input_tokens: 10,
      output_tokens: 5,
      reasoning_tokens: 2,
      total_tokens: 17,
      error_reason: null,
    });
    expect(s.events.map((e) => e.eventName)).toEqual(["ai_call"]);
    expect(JSON.stringify(s.events)).not.toContain("u1");
  });

  it.each([
    [{ result: "used_up" }, "ai_error:used_up"],
    [{ result: "minute" }, "ai_error:busy"],
    [{ result: "daily" }, "ai_error:unavailable"],
    [{ result: "duplicate" }, "ai_error:unavailable"],
    [null, "ai_error:unavailable"],
    [new Error("missing function"), "ai_error:unavailable"],
  ])("sends nothing when the reservation is %o", async (reserve, message) => {
    const s = setup(reserve);
    const send = vi.fn();
    await expect(call(s, send)).rejects.toThrow(message);
    expect(send).not.toHaveBeenCalled();
    expect(s.rows).toEqual([]);
    expect(s.events.map((e) => e.eventName)).toEqual(["ai_quota_denied"]);
  });

  it("a feature that is not in the plan is refused before anything is reserved", async () => {
    const s = setup();
    const send = vi.fn();
    const before = AI_MONTHLY_QUOTA.beta.tutor;
    AI_MONTHLY_QUOTA.beta.tutor = 0;
    try {
      await expect(call(s, send)).rejects.toThrow("ai_error:not_in_plan");
    } finally {
      AI_MONTHLY_QUOTA.beta.tutor = before;
    }
    expect(send).not.toHaveBeenCalled();
    expect(s.rpc).not.toHaveBeenCalled();
    expect(s.events).toMatchObject([
      { eventName: "ai_quota_denied", properties: { why: "not_in_plan" } },
    ]);
  });

  it("resends once, as the same call, when the provider is briefly unavailable", async () => {
    const s = setup();
    const send = vi
      .fn<() => Promise<AiAnswer<string>>>()
      .mockRejectedValueOnce(providerDown(529))
      .mockResolvedValueOnce({ value: "hi" });
    await expect(call(s, send)).resolves.toBe("hi");
    expect(s.rpc.mock.calls.map((c) => c[0])).toEqual(["reserve_ai_call", "reserve_ai_request"]);
    expect(s.rows).toHaveLength(1);
    expect(s.rows[0]).toMatchObject({ status: "succeeded", attempts: 2 });
  });

  it("gives up after one resend, and does not resend without budget or time", async () => {
    for (const [s, timeoutMs, sends] of [
      [setup(), undefined, 2],
      [setup(undefined, "minute"), undefined, 1],
      [setup(), 4_000, 1],
    ] as const) {
      const send = vi.fn().mockRejectedValue(providerDown(503));
      await expect(call(s, send, timeoutMs)).rejects.toThrow("ai_error:failed");
      expect(send).toHaveBeenCalledTimes(sends);
      expect(s.rows[0]).toMatchObject({ status: "failed", error_reason: "http_503" });
    }
  });

  it("never resends a 429, a 400, an unusable answer, a network error or a timeout", async () => {
    const cases: Array<[Error, string, string]> = [
      [providerDown(429), "http_429", "ai_error:failed"],
      [providerDown(400), "http_400", "ai_error:failed"],
      [new ProviderError("invalid_response"), "invalid_response", "ai_error:unreadable"],
      [new Error(SECRET), "network", "ai_error:failed"],
    ];
    for (const [error, reason, message] of cases) {
      const s = setup();
      const send = vi.fn().mockRejectedValue(error);
      await expect(call(s, send)).rejects.toThrow(message);
      expect(send).toHaveBeenCalledTimes(1);
      expect(s.rows[0]).toMatchObject({ status: "failed", error_reason: reason });
    }
    const s = setup();
    const slow = vi.fn(() => new Promise<never>((_, no) => setTimeout(() => no(new Error()), 30)));
    await expect(call(s, slow, 5)).rejects.toThrow("ai_error:failed");
    expect(s.rows[0]).toMatchObject({ status: "failed", error_reason: "timeout" });
  });
});

describe("streamAiSpeech", () => {
  const events = [
    'data: {"type":"speech.audio.delta","audio":"AAAA"}\n\ndata: {"type":"speech.',
    'audio.done","usage":{"input_tokens":3,"output_tokens":9,"total_tokens":12}}\n\n',
  ];
  const body = (chunks: string[]) =>
    new ReadableStream<Uint8Array>({
      start(c) {
        for (const chunk of chunks) c.enqueue(new TextEncoder().encode(chunk));
        c.close();
      },
    });
  const speak = (s: ReturnType<typeof setup>, res: Response) => {
    s.deps.env.OPENAI_API_KEY = "test";
    return streamAiSpeech(
      { userId: "u1", text: "hej", voice: "alloy" },
      { ...s.deps, fetch: async () => res },
    );
  };

  it("passes the audio through and records the provider's token counts", async () => {
    const s = setup();
    const stream = await speak(s, new Response(body(events)));
    expect(s.rows).toEqual([]);
    expect(await new Response(stream).text()).toBe(events.join(""));
    expect(s.rows).toHaveLength(1);
    expect(s.rows[0]).toMatchObject({ status: "succeeded", input_tokens: 3, total_tokens: 12 });
  });

  it("does not count an answer without audio", async () => {
    const s = setup();
    await new Response(await speak(s, new Response(body([])))).text();
    expect(s.rows[0]).toMatchObject({ status: "failed", error_reason: "invalid_response" });
  });

  it("counts when the listener leaves after hearing audio, once", async () => {
    const s = setup();
    const reader = (await speak(s, new Response(body(events)))).getReader();
    await reader.read();
    await reader.cancel();
    expect(s.rows).toHaveLength(1);
    expect(s.rows[0]).toMatchObject({ status: "succeeded" });
  });

  it("hides the provider's error text", async () => {
    const s = setup();
    await expect(speak(s, new Response(SECRET, { status: 401 }))).rejects.toThrow(
      "ai_error:failed",
    );
    expect(JSON.stringify([s.rows, s.events])).not.toContain(SECRET);
  });
});

describe("settings", () => {
  it("picks the feature's model, then the shared one, then the default", () => {
    const env = { ANTHROPIC_MODEL_LESSON: "claude-sonnet-5", ANTHROPIC_MODEL: "claude-opus-5" };
    expect(aiModelFor("ANTHROPIC", "lesson", env)).toBe("claude-sonnet-5");
    expect(aiModelFor("ANTHROPIC", "tutor", env)).toBe("claude-opus-5");
    expect(aiModelFor("ANTHROPIC", "tutor", {})).toMatch(/^claude-/);
    expect(aiModelFor("OPENAI", "lesson_audio", {})).toBe("gpt-4o-mini-tts");
  });

  it("skips a value that is not a model name and logs only the setting's name", () => {
    const value = "sk-ant-not a model";
    expect(aiModelFor("ANTHROPIC", "lesson", { ANTHROPIC_MODEL_LESSON: value })).toBe(
      aiModelFor("ANTHROPIC", "lesson", {}),
    );
    expect(JSON.stringify(logged.mock.calls)).toContain("ANTHROPIC_MODEL_LESSON");
    expect(JSON.stringify(logged.mock.calls)).not.toContain(value);
  });

  it("reads the global budget, where 0 switches AI off and nonsense means the default", () => {
    expect(aiLimits({ AI_DAILY_REQUEST_LIMIT: "0" })).toEqual({ daily: 0, perMinute: 30 });
    expect(aiLimits({ AI_REQUESTS_PER_MINUTE_LIMIT: "-1" })).toEqual({ daily: 500, perMinute: 30 });
  });

  it("separates reasoning from output tokens", () => {
    expect(
      tokensFrom({
        inputTokens: 10,
        outputTokens: 7,
        totalTokens: 17,
        outputTokenDetails: { reasoningTokens: 2, textTokens: 5 },
        inputTokenDetails: {
          noCacheTokens: undefined,
          cacheReadTokens: undefined,
          cacheWriteTokens: undefined,
        },
      }),
    ).toEqual(TOKENS);
  });
});
