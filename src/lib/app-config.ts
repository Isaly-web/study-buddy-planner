// App-level identity and contact settings used by foundation UI (footer, legal pages, auth page).
// Shared/isomorphic — safe for client and server. Other Isaly apps keep a file with this same
// shape; only the values differ.

export const APP_NAME = "Studieplan";

/** Title of every page except the landing page: its own title, then the app's name. */
export const pageTitle = (title: string): string => `${title} – ${APP_NAME}`;

// This app's own private bucket for feedback screenshots; the folder is the user's id
// (supabase/migrations/20270101190000_own_feedback_bucket.sql). Never another app's bucket.
export const FEEDBACK_BUCKET = "study-buddy-planner-feedback";

// Support address confirmed by Isaly on 2026-11-03.
export const SUPPORT_EMAIL = "support@isaly.se";

export const SUPPORT_MAILTO = `mailto:${SUPPORT_EMAIL}`;
