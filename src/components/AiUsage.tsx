import { HelpHint } from "@/components/help/HelpHint";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAiUsage } from "@/hooks/use-ai-usage";
import { formatResetDate } from "@/lib/ai-errors";
import type { AiFeature } from "@/lib/ai-plan";
import { useTranslation } from "@/lib/i18n";

/** Next to an AI action: says so when only a few calls are left or the limit is reached.
 * Otherwise, and when the usage cannot be read, nothing: it never blocks the action. */
export function AiQuotaNote({ feature }: { feature: AiFeature }) {
  const { t, language } = useTranslation();
  const { data } = useAiUsage();
  const usage = data?.features.find((f) => f.feature === feature);
  if (!data || !usage || usage.state === "ok") return null;
  const text = {
    low: t("ai_note.low").replace("{n}", String(usage.remaining)),
    used_up: t("ai_error.used_up").replace("{date}", formatResetDate(data.resetsAt, language)),
    not_in_plan: t("ai_usage.not_in_plan"),
  }[usage.state];
  return (
    <p role="status" className="text-xs text-muted-foreground">
      {text}
    </p>
  );
}

export function AiUsageCard() {
  const { t, language } = useTranslation();
  const { data, isLoading, refetch } = useAiUsage();
  const number = (n: number) => n.toLocaleString(language === "en" ? "en-GB" : "sv-SE");

  return (
    <Card className="p-5">
      <div className="flex items-center gap-1">
        <h2 className="font-semibold">{t("ai_usage.title")}</h2>
        <HelpHint topic="ai--anvandning" title={t("ai_usage.title")}>
          {t("ai_usage.explain")}
        </HelpHint>
      </div>
      {isLoading ? (
        <p className="mt-2 text-sm text-muted-foreground">{t("loading")}…</p>
      ) : !data ? (
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          {t("ai_usage.error")}
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            {t("try_again")}
          </Button>
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("ai_usage.plan")}: {t(`ai_usage.tier_${data.tier}`)}.{" "}
            {t("ai_usage.resets").replace("{date}", formatResetDate(data.resetsAt, language))}.
          </p>
          <ul className="mt-4 space-y-4">
            {data.features.map((f) => {
              const label = t(`ai_usage.feature.${f.feature}`);
              const status =
                f.state === "used_up" || f.state === "not_in_plan"
                  ? t(`ai_usage.${f.state}`)
                  : t("ai_usage.left").replace("{n}", number(f.remaining));
              return (
                <li key={f.feature}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                    <span className="font-medium">{label}</span>
                    <span className="text-muted-foreground">
                      {t("ai_usage.used_of")
                        .replace("{used}", number(f.used))
                        .replace("{limit}", number(f.limit))}{" "}
                      · {status}
                    </span>
                  </div>
                  <Progress
                    aria-label={label}
                    className="mt-1.5 h-2"
                    value={f.limit > 0 ? Math.min(100, (f.used / f.limit) * 100) : 100}
                  />
                </li>
              );
            })}
          </ul>
          <h3 className="mt-6 text-sm font-semibold">{t("ai_usage.tokens")}</h3>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr>
                  <th className="py-1 pr-3 font-medium">{t("ai_usage.model")}</th>
                  <th className="py-1 pr-3 text-right font-medium">{t("ai_usage.calls")}</th>
                  <th className="py-1 pr-3 text-right font-medium">{t("ai_usage.tokens_in")}</th>
                  <th className="py-1 pr-3 text-right font-medium">{t("ai_usage.tokens_out")}</th>
                  <th className="py-1 text-right font-medium">{t("ai_usage.tokens_total")}</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {data.models.map((m) => (
                  <tr key={m.model} className="border-t">
                    <td className="break-all py-1.5 pr-3">{m.model}</td>
                    <td className="py-1.5 pr-3 text-right">{number(m.calls)}</td>
                    <td className="py-1.5 pr-3 text-right">{number(m.inputTokens)}</td>
                    <td className="py-1.5 pr-3 text-right">{number(m.outputTokens)}</td>
                    <td className="py-1.5 text-right">{number(m.totalTokens)}</td>
                  </tr>
                ))}
                <tr className="border-t font-semibold">
                  <td className="py-1.5 pr-3">{t("ai_usage.tokens_total")}</td>
                  <td className="py-1.5 pr-3 text-right">
                    {number(data.models.reduce((sum, m) => sum + m.calls, 0))}
                  </td>
                  <td className="py-1.5 pr-3 text-right">{number(data.totals.inputTokens)}</td>
                  <td className="py-1.5 pr-3 text-right">{number(data.totals.outputTokens)}</td>
                  <td className="py-1.5 text-right">{number(data.totals.totalTokens)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{t("ai_usage.explain")}</p>
        </>
      )}
    </Card>
  );
}
