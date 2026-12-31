import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { aiErrorText } from "@/lib/ai-errors";
import { getMyAiUsage } from "@/lib/ai-usage.functions";
import { useTranslation } from "@/lib/i18n";

const USAGE_KEY = ["ai-usage"];

export function useAiUsage() {
  const fn = useServerFn(getMyAiUsage);
  return useQuery({ queryKey: USAGE_KEY, queryFn: () => fn(), staleTime: 60_000, retry: 1 });
}

/** Call after an AI request, so the numbers shown are the current ones. */
export function useRefreshAiUsage() {
  const qc = useQueryClient();
  return useCallback(() => void qc.invalidateQueries({ queryKey: USAGE_KEY }), [qc]);
}

/** Text for a failed AI request; `fallback` when the error is not from the AI gateway. */
export function useAiErrorText() {
  const { t, language } = useTranslation();
  return (error: unknown, fallback: string) => aiErrorText(error, t, language) ?? fallback;
}
