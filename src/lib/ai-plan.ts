// AI features, plans and allowances (Isaly App Foundation, "AI usage and quotas"). The one
// definition: the server enforces these numbers, and the account page and the help centre show them.
//
// The app has no paid plan (it is free during the beta), so everyone has the plan "beta".

export const AI_FEATURES = [
  "study_plan", // a day-by-day plan for an exam
  "exercises", // a set of E/C/A exercises for a task
  "tutor", // hints, grading and new similar questions while practising
  "lesson", // a walkthrough to read, listen to or see as examples
  "lesson_audio", // the walkthrough read aloud
  "vocabulary_import", // words read from text, an image or a PDF
] as const;
export type AiFeature = (typeof AI_FEATURES)[number];

export type AiTier = "beta";

/** Calls per person, feature and calendar month (UTC). */
export const AI_MONTHLY_QUOTA: Record<AiTier, Record<AiFeature, number>> = {
  beta: {
    study_plan: 10,
    exercises: 30,
    tutor: 150,
    lesson: 30,
    lesson_audio: 10,
    vocabulary_import: 10,
  },
};

/** The single place that decides a person's plan. */
export function aiTierFor(_userId: string): AiTier {
  return "beta";
}

export function startOfUtcMonth(now: Date = new Date()): string {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

/** When the allowance starts again: 00:00 UTC on the 1st of next month. */
export function nextUtcMonthStart(now: Date = new Date()): string {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString();
}
