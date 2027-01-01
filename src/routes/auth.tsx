import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import {
  PASSWORD_MIN_LENGTH,
  isExistingAccountSignup,
  isNewPasswordLongEnough,
} from "@isaly/app-foundation/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PasswordInput } from "@/components/PasswordInput";
import { BookOpenCheck } from "lucide-react";
import { analytics } from "@/lib/analytics-sdk";
import { authErrorText, authText, rememberRedirect, safeRedirect } from "@/lib/auth-text";
import { useTranslation } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { APP_NAME, SUPPORT_MAILTO, pageTitle } from "@/lib/app-config";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string; mode?: "signup" } => ({
    ...(typeof search.redirect === "string" ? { redirect: search.redirect } : {}),
    ...(search.mode === "signup" ? { mode: "signup" as const } : {}),
  }),
  head: () => ({
    meta: [
      { title: pageTitle("Logga in") },
      {
        name: "description",
        content: "Logga in eller skapa konto för att börja planera dina prov.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

// The sign-in rules every Isaly app shares (Isaly App Foundation, "Authentication").
type Mode = "signin" | "signup" | "forgot" | "check-email" | "reset-sent";
type Notice = { tone: "error" | "info"; text: string } | null;

function AuthPage() {
  const router = useRouter();
  const search = Route.useSearch();
  const target = safeRedirect(search.redirect);
  const { t, language } = useTranslation();
  const [mode, setMode] = useState<Mode>(search.mode ?? "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [ageOk, setAgeOk] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.history.replace(target);
    });
  }, [router, target]);

  function switchMode(next: Mode, nextNotice: Notice = null) {
    setMode(next);
    setNotice(nextNotice);
    setPassword("");
  }

  const fail = (text: string) => setNotice({ tone: "error", text });

  async function signIn() {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    router.history.replace(target);
  }

  async function signUp() {
    if (!ageOk) return fail(t("auth_age_required"));
    if (!isNewPasswordLongEnough(password)) {
      return fail(authText(language, "auth.validation.password_min"));
    }
    analytics.track("signup_started", { method: "email" });
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { display_name: name || email.split("@")[0] },
      },
    });
    if (error) throw error;
    // The address already has an Isaly account (perhaps from another app): never a dead end.
    if (isExistingAccountSignup(data.user)) {
      switchMode("signin", { tone: "info", text: authText(language, "auth.signup.existing") });
      return;
    }
    analytics.track("signup_completed", { method: "email" });
    if (data.session) router.history.replace(target);
    else switchMode("check-email");
  }

  async function requestReset() {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    // The answer is the same whether or not the account exists.
    if (error) console.error("[auth] password reset request failed", error.code ?? error.name);
    switchMode("reset-sent");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setNotice(null);
    try {
      if (mode === "signup") await signUp();
      else if (mode === "forgot") await requestReset();
      else await signIn();
    } catch (err) {
      fail(authErrorText(err, language, t));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    if (mode === "signup" && !ageOk) return fail(t("auth_age_required"));
    setLoading(true);
    setNotice(null);
    // signup_completed is sent when the browser comes back (_authenticated/route.tsx).
    if (mode === "signup") analytics.track("signup_started", { method: "google" });
    rememberRedirect(target);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (error) {
      fail(authErrorText(error, language, t));
      setLoading(false);
    }
  }

  const choosing = mode === "signin" || mode === "signup";
  const sent = mode === "check-email" || mode === "reset-sent";
  const title = {
    signin: t("login"),
    signup: t("register"),
    forgot: t("auth_forgot_title"),
    "check-email": t("auth_check_email_title"),
    "reset-sent": t("auth_check_email_title"),
  }[mode];

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-4 flex justify-end">
          <LanguageSwitcher />
        </div>
        <Link
          to="/"
          className="mb-6 flex items-center justify-center gap-2 text-lg font-semibold text-foreground"
        >
          <BookOpenCheck className="h-6 w-6 text-primary" aria-hidden="true" />
          {APP_NAME}
        </Link>
        <Card className="space-y-4 p-6">
          {choosing && (
            <Tabs value={mode} onValueChange={(v) => switchMode(v as Mode)}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">{t("login")}</TabsTrigger>
                <TabsTrigger value="signup">{t("register")}</TabsTrigger>
              </TabsList>
            </Tabs>
          )}
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            {!sent && (
              <p className="mt-1 text-sm text-muted-foreground">
                {mode === "signin"
                  ? t("welcome_back") + "."
                  : mode === "signup"
                    ? t("signup_blurb")
                    : t("auth_forgot_blurb")}
              </p>
            )}
          </div>

          {notice && (
            <p
              role={notice.tone === "error" ? "alert" : "status"}
              className={`rounded-md border p-3 text-sm ${
                notice.tone === "error"
                  ? "border-destructive/40 bg-destructive/5 text-destructive"
                  : "bg-muted"
              }`}
            >
              {notice.text}
            </p>
          )}

          {sent ? (
            <p role="status" className="break-words text-sm">
              {t(mode === "check-email" ? "auth_check_email_body" : "auth_reset_sent_body").replace(
                "{email}",
                email,
              )}
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "signup" && (
                <div className="space-y-1.5">
                  <Label htmlFor="name">{t("name")}</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("name_placeholder")}
                    maxLength={50}
                    autoComplete="name"
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="email">{t("email")}</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              {mode !== "forgot" && (
                <div className="space-y-1.5">
                  <Label htmlFor="password">{t("password")}</Label>
                  <PasswordInput
                    id="password"
                    required
                    // Only where a password is chosen: older accounts may have a shorter one.
                    minLength={mode === "signup" ? PASSWORD_MIN_LENGTH : undefined}
                    aria-describedby={mode === "signup" ? "password-rule" : undefined}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  />
                  {mode === "signup" && (
                    <p id="password-rule" className="text-xs text-muted-foreground">
                      {authText(language, "auth.validation.password_min")}
                    </p>
                  )}
                </div>
              )}
              {mode === "signup" && (
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    required
                    checked={ageOk}
                    onChange={(e) => setAgeOk(e.target.checked)}
                    className="mt-0.5 h-4 w-4"
                  />
                  <span>{t("auth_age_confirm")}</span>
                </label>
              )}
              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading
                  ? t("loading") + "…"
                  : mode === "forgot"
                    ? t("auth_forgot_button")
                    : mode === "signup"
                      ? t("register")
                      : t("login")}
              </Button>
            </form>
          )}

          {choosing && (
            <>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <div className="h-px flex-1 bg-border" />
                {t("auth_or")}
                <div className="h-px flex-1 bg-border" />
              </div>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleGoogle}
                disabled={loading}
              >
                {t("auth_google")}
              </Button>
            </>
          )}

          {mode !== "signup" && (
            <div className="text-center text-sm">
              <button
                type="button"
                className="min-h-6 font-medium text-primary hover:underline"
                onClick={() => switchMode(mode === "signin" ? "forgot" : "signin")}
              >
                {mode === "signin" ? t("auth_forgot_link") : t("auth_back_to_login")}
              </button>
            </div>
          )}
        </Card>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          {t("auth_terms_prefix")}{" "}
          <Link to="/terms" className="underline">
            {t("auth_terms_terms")}
          </Link>{" "}
          {t("auth_terms_and")}{" "}
          <Link to="/privacy" className="underline">
            {t("auth_terms_privacy")}
          </Link>
          . {t("auth_terms_help")}{" "}
          <a href={SUPPORT_MAILTO} className="underline">
            {t("auth_terms_support")}
          </a>
          .
        </p>
      </div>
    </main>
  );
}
