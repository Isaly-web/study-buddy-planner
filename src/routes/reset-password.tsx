import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { PASSWORD_MIN_LENGTH, isNewPasswordLongEnough } from "@isaly/app-foundation/auth";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/PasswordInput";
import { authErrorText, authText } from "@/lib/auth-text";
import { useTranslation } from "@/lib/i18n";
import { pageTitle } from "@/lib/app-config";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: pageTitle("Nytt lösenord") },
      { name: "description", content: "Välj ett nytt lösenord för ditt Isaly-konto." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const { t, language } = useTranslation();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The link in the e-mail signs the browser in. No session = an expired or already used link.
  const [hasSession, setHasSession] = useState<boolean | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setHasSession(!!data.session));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isNewPasswordLongEnough(password)) {
      setError(authText(language, "auth.validation.password_min"));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { error: failure } = await supabase.auth.updateUser({ password });
      if (failure) throw failure;
      toast.success(t("auth_password_updated"));
      navigate({ to: "/dashboard", replace: true });
    } catch (err) {
      setError(authErrorText(err, language, t));
      setLoading(false);
    }
  }

  const message = hasSession === false ? authText(language, "auth.error.link_expired") : error;

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <Card className="w-full max-w-md space-y-4 p-6">
        <h1 className="text-2xl font-semibold tracking-tight">{t("auth_new_password_title")}</h1>
        {message && (
          <p
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
          >
            {message}
          </p>
        )}
        {hasSession === false ? (
          <Link to="/auth" className="text-sm font-medium text-primary hover:underline">
            {t("auth_back_to_login")}
          </Link>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="new-password">{t("auth_new_password_label")}</Label>
              <PasswordInput
                id="new-password"
                required
                minLength={PASSWORD_MIN_LENGTH}
                aria-describedby="password-rule"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
              />
              <p id="password-rule" className="text-xs text-muted-foreground">
                {authText(language, "auth.validation.password_min")}
              </p>
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={loading || !hasSession}>
              {loading ? t("loading") + "…" : t("auth_new_password_button")}
            </Button>
          </form>
        )}
      </Card>
    </main>
  );
}
