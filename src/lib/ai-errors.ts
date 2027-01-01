// Why an AI request was refused or failed, as the browser gets it. A server function can only
// send an error message, so the code travels in the message and is translated here. Provider
// errors and allowance limits are separate messages, and no provider text is ever included.
import { nextUtcMonthStart } from "@/lib/ai-plan";

export const AI_ERROR_CODES = [
  "not_in_plan",
  "used_up",
  "busy",
  "unavailable",
  "failed",
  "unreadable",
] as const;
export type AiErrorCode = (typeof AI_ERROR_CODES)[number];

const PREFIX = "ai_error:";

export class AiError extends Error {
  constructor(readonly code: AiErrorCode) {
    super(PREFIX + code);
    this.name = "AiError";
  }
}

export function aiErrorCode(error: unknown): AiErrorCode | null {
  const message = error instanceof Error ? error.message : "";
  return AI_ERROR_CODES.find((code) => message === PREFIX + code) ?? null;
}

export function formatResetDate(iso: string, language: string): string {
  return new Date(iso).toLocaleDateString(language === "en" ? "en-GB" : "sv-SE", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

/** The text to show, or null when the error did not come from the AI gateway. */
export function aiErrorText(
  error: unknown,
  t: (key: string) => string,
  language: string,
): string | null {
  const code = aiErrorCode(error);
  if (!code) return null;
  return t(`ai_error.${code}`).replace("{date}", formatResetDate(nextUtcMonthStart(), language));
}
