import {
  AUTH_MESSAGES,
  authErrorMessage,
  type AuthErrorLike,
  type AuthMessageKey,
} from "@isaly/app-foundation/auth";

// Texts and redirect rules for /auth and /reset-password (Isaly App Foundation, "Authentication").
// The messages every Isaly app shares come from @isaly/app-foundation, not from our dictionaries.

type Translate = (key: string) => string;

export function authText(language: string, key: AuthMessageKey): string {
  return AUTH_MESSAGES[language === "en" ? "en" : "sv"][key];
}

/** Never the provider's own message: known errors are translated, the rest get a generic text. */
export function authErrorText(error: unknown, language: string, t: Translate): string {
  const messages = AUTH_MESSAGES[language === "en" ? "en" : "sv"];
  return authErrorMessage(error as AuthErrorLike, (key) =>
    Object.hasOwn(messages, key) ? messages[key as AuthMessageKey] : t(key),
  );
}

export const SIGNED_IN_ENTRY = "/dashboard";

/** Where to go after sign-in: the page the user tried to reach, if it is a path in this app. */
export function safeRedirect(target: unknown): string {
  if (typeof target !== "string" || !target.startsWith("/")) return SIGNED_IN_ENTRY;
  try {
    // Resolving catches "//host", "/\host" and control characters the browser would strip.
    const url = new URL(target, "https://internal.invalid");
    if (url.origin !== "https://internal.invalid" || url.pathname.startsWith("//")) {
      return SIGNED_IN_ENTRY;
    }
    if (url.pathname === "/" || url.pathname === "/auth") return SIGNED_IN_ENTRY;
    return url.pathname + url.search + url.hash;
  } catch {
    return SIGNED_IN_ENTRY;
  }
}

// Google sends the browser back to "/", so the page the user tried to reach is kept in this tab.
const REDIRECT_KEY = "auth-redirect";

export function rememberRedirect(target: string): void {
  try {
    sessionStorage.setItem(REDIRECT_KEY, target);
  } catch {
    /* storage unavailable: the user lands on the dashboard */
  }
}

export function takeRedirect(): string {
  try {
    const target = sessionStorage.getItem(REDIRECT_KEY);
    sessionStorage.removeItem(REDIRECT_KEY);
    return safeRedirect(target);
  } catch {
    return SIGNED_IN_ENTRY;
  }
}
