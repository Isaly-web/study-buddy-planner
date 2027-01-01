import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  BookOpenCheck,
  BarChart3,
  CalendarDays,
  LogOut,
  MessageSquare,
  UserRound,
} from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useTranslation } from "@/lib/i18n";
import { APP_NAME } from "@/lib/app-config";

export function AppHeader() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  }
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-y-2 px-4 py-3 sm:px-6">
        <Link to="/dashboard" className="flex items-center gap-2 font-semibold">
          <BookOpenCheck className="h-5 w-5 text-primary" />
          {APP_NAME}
        </Link>
        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <Button asChild variant="ghost" size="sm">
            <Link to="/plan" aria-label={t("plan")}>
              <CalendarDays className="h-4 w-4" />
              <span className="ml-1.5 hidden sm:inline">{t("plan")}</span>
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/stats" aria-label={t("stats")}>
              <BarChart3 className="h-4 w-4" />
              <span className="ml-1.5 hidden sm:inline">{t("stats")}</span>
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/feedback" aria-label={t("feedback")}>
              <MessageSquare className="h-4 w-4" />
              <span className="ml-1.5 hidden sm:inline">{t("feedback")}</span>
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/account" aria-label={t("account")}>
              <UserRound className="h-4 w-4" />
              <span className="ml-1.5 hidden sm:inline">{t("account")}</span>
            </Link>
          </Button>
          <Button variant="ghost" size="sm" aria-label={t("logout")} onClick={signOut}>
            <LogOut className="h-4 w-4" />
            <span className="ml-1.5 hidden sm:inline">{t("logout")}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
