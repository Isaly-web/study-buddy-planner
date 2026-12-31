// A person's AI usage this month as the account page shows it. Pure: the rows are read on the
// server (ai-usage.functions.ts). Calls and tokens are two measures: the allowance counts calls;
// tokens only show how much work the AI did.
import { AI_FEATURES, AI_MONTHLY_QUOTA, type AiFeature, type AiTier } from "@/lib/ai-plan";

export type AiUsageRow = {
  feature: string;
  model: string | null;
  input_tokens: number | null;
  output_tokens: number | null;
  reasoning_tokens: number | null;
  total_tokens: number | null;
};

export type AiTokenTotals = { inputTokens: number; outputTokens: number; totalTokens: number };
export type AiFeatureState = "ok" | "low" | "used_up" | "not_in_plan";
export type AiFeatureUsage = {
  feature: AiFeature;
  limit: number;
  used: number;
  remaining: number;
  state: AiFeatureState;
};
export type AiUsageSummary = {
  tier: AiTier;
  resetsAt: string;
  features: AiFeatureUsage[];
  models: Array<AiTokenTotals & { model: string; calls: number }>;
  totals: AiTokenTotals;
};

/** "Only a few left": at most 2 left, or at most a fifth, once something has been used. */
export function featureState(limit: number, used: number): AiFeatureState {
  if (limit <= 0) return "not_in_plan";
  const remaining = limit - used;
  if (remaining <= 0) return "used_up";
  return used > 0 && (remaining <= 2 || remaining <= limit * 0.2) ? "low" : "ok";
}

/** rows: one person's rows this month that count (reserved or succeeded). */
export function summarizeAiUsage(
  rows: AiUsageRow[],
  tier: AiTier,
  resetsAt: string,
): AiUsageSummary {
  const totals = { inputTokens: 0, outputTokens: 0, totalTokens: 0 };
  const models = new Map<string, AiUsageSummary["models"][number]>();
  for (const row of rows) {
    const inputTokens = row.input_tokens ?? 0;
    const outputTokens = (row.output_tokens ?? 0) + (row.reasoning_tokens ?? 0);
    const totalTokens = row.total_tokens ?? inputTokens + outputTokens;
    const targets: AiTokenTotals[] = [totals];
    if (row.model) {
      const m = models.get(row.model) ?? {
        model: row.model,
        calls: 0,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
      };
      m.calls += 1;
      models.set(row.model, m);
      targets.push(m);
    }
    for (const target of targets) {
      target.inputTokens += inputTokens;
      target.outputTokens += outputTokens;
      target.totalTokens += totalTokens;
    }
  }
  return {
    tier,
    resetsAt,
    features: AI_FEATURES.map((feature) => {
      const limit = AI_MONTHLY_QUOTA[tier][feature];
      const used = rows.filter((r) => r.feature === feature).length;
      return {
        feature,
        limit,
        used,
        remaining: Math.max(0, limit - used),
        state: featureState(limit, used),
      };
    }),
    models: [...models.values()].sort((a, b) => b.totalTokens - a.totalTokens),
    totals,
  };
}
