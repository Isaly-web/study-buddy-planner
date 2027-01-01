import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiTierFor, nextUtcMonthStart, startOfUtcMonth } from "@/lib/ai-plan";
import { summarizeAiUsage, type AiUsageRow, type AiUsageSummary } from "@/lib/ai-usage";

// ai_usage is server-only, so it is read with the service role, for the signed-in person only.
export const getMyAiUsage = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AiUsageSummary> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const admin = supabaseAdmin as unknown as SupabaseClient;
    const rows: AiUsageRow[] = [];
    // The API returns at most 1000 rows at a time.
    for (let from = 0; ; from += 1000) {
      const { data, error } = await admin
        .from("ai_usage")
        .select("feature, model, input_tokens, output_tokens, reasoning_tokens, total_tokens")
        .eq("user_id", context.userId)
        .gte("created_at", startOfUtcMonth())
        // A reservation that never finished stops counting after 5 minutes, as in the database.
        .or(
          `status.eq.succeeded,and(status.eq.reserved,created_at.gt.${new Date(Date.now() - 5 * 60_000).toISOString()})`,
        )
        .order("created_at")
        .range(from, from + 999);
      if (error) throw new Error("AI usage could not be read");
      rows.push(...(data as AiUsageRow[]));
      if (data.length < 1000) break;
    }
    return summarizeAiUsage(rows, aiTierFor(context.userId), nextUtcMonthStart());
  });
