import { Link } from "@tanstack/react-router";
import { BookOpenCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useTranslation } from "@/lib/i18n";
import { APP_NAME } from "@/lib/app-config";

/** Header of the public help pages. "/" sends a signed-in user on to the app. */
export function PublicHeader() {
  const { t } = useTranslation();
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <BookOpenCheck className="h-5 w-5 text-primary" aria-hidden="true" />
          {APP_NAME}
        </Link>
        <div className="flex items-center gap-1">
          <LanguageSwitcher />
          <Button asChild variant="ghost" size="sm">
            <Link to="/help">{t("help")}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
