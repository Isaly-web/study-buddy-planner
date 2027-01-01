import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { AiError, aiErrorCode, aiErrorText, formatResetDate } from "./ai-errors";
import { AI_FEATURES, AI_MONTHLY_QUOTA, nextUtcMonthStart, startOfUtcMonth } from "./ai-plan";
import { featureState, summarizeAiUsage, type AiUsageRow } from "./ai-usage";

const row = (feature: string, model: string | null, tokens: number | null = null): AiUsageRow => ({
  feature,
  model,
  input_tokens: tokens,
  output_tokens: tokens,
  reasoning_tokens: null,
  total_tokens: null,
});

describe("allowances", () => {
  it("every feature has a real limit", () => {
    for (const f of AI_FEATURES) expect(AI_MONTHLY_QUOTA.beta[f]).toBeGreaterThan(0);
  });

  it("run per calendar month in UTC", () => {
    const newYear = new Date("2026-12-31T23:59:59Z");
    expect(startOfUtcMonth(newYear)).toBe("2026-12-01T00:00:00.000Z");
    expect(nextUtcMonthStart(newYear)).toBe("2027-01-01T00:00:00.000Z");
    expect(startOfUtcMonth(new Date("2027-01-01T00:00:00Z"))).toBe("2027-01-01T00:00:00.000Z");
  });

  it("states: full, nearly used up, used up, not in the plan", () => {
    expect(featureState(20, 0)).toBe("ok");
    expect(featureState(20, 15)).toBe("ok");
    expect(featureState(20, 16)).toBe("low");
    expect(featureState(20, 20)).toBe("used_up");
    expect(featureState(20, 21)).toBe("used_up");
    expect(featureState(0, 0)).toBe("not_in_plan");
  });
});

describe("summarizeAiUsage", () => {
  it("counts calls per feature and tokens per model", () => {
    const s = summarizeAiUsage(
      [row("tutor", "a", 10), row("tutor", "b", 100), row("lesson", "a", 1), row("lesson", null)],
      "beta",
      "2027-01-01T00:00:00.000Z",
    );
    expect(s.features.find((f) => f.feature === "tutor")).toMatchObject({ used: 2 });
    expect(s.features.find((f) => f.feature === "lesson")).toMatchObject({ used: 2 });
    expect(s.models).toEqual([
      { model: "b", calls: 1, inputTokens: 100, outputTokens: 100, totalTokens: 200 },
      { model: "a", calls: 2, inputTokens: 11, outputTokens: 11, totalTokens: 22 },
    ]);
    expect(s.totals).toEqual({ inputTokens: 111, outputTokens: 111, totalTokens: 222 });
  });
});

describe("AI error messages", () => {
  const t = (key: string) => (key === "ai_error.used_up" ? "slut till {date}" : key);

  it("survive the way to the browser as a plain error message", () => {
    const received = new Error(new AiError("used_up").message);
    expect(aiErrorCode(received)).toBe("used_up");
    expect(aiErrorText(received, t, "sv")).toMatch(/^slut till 1 \S+$/);
  });

  it("other errors are not translated", () => {
    expect(aiErrorText(new Error("boom"), t, "sv")).toBeNull();
  });

  it("show the reset date in UTC, not the day before", () => {
    expect(formatResetDate("2027-01-01T00:00:00.000Z", "sv")).toBe("1 januari");
    expect(formatResetDate("2027-01-01T00:00:00.000Z", "en")).toBe("1 January");
  });
});

describe("one entry to AI", () => {
  it("only the gateway contacts an AI provider", () => {
    for (const file of [
      "src/lib/exams.functions.ts",
      "src/lib/vocabulary.functions.ts",
      "src/routes/api/lesson-audio.ts",
    ]) {
      const source = readFileSync(file, "utf8");
      expect(source, file).toContain("ai-gateway.server");
      expect(source, file).not.toMatch(/generateObject|api\.openai\.com|_API_KEY/);
    }
  });
});
