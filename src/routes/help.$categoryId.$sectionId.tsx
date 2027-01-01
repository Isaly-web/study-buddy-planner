import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { HelpArticle } from "@/components/help/HelpArticle";
import { PublicHeader } from "@/components/PublicHeader";
import { SUPPORT_MAILTO } from "@/lib/app-config";
import { HELP_CONTENT, findSection, helpLanguage } from "@/lib/help/content";
import { useTranslation } from "@/lib/i18n";
import { helpArticleHead } from "@/lib/public-pages";

export const Route = createFileRoute("/help/$categoryId/$sectionId")({
  loader: ({ params }) => {
    if (!findSection("sv", params.categoryId, params.sectionId)) throw notFound();
  },
  head: ({ params }) => helpArticleHead(params.categoryId, params.sectionId),
  component: HelpArticlePage,
});

function HelpArticlePage() {
  const { categoryId, sectionId } = Route.useParams();
  const { t, language } = useTranslation();
  const lang = helpLanguage(language);
  const section = findSection(lang, categoryId, sectionId);
  const others =
    HELP_CONTENT[lang]
      .find((c) => c.id === categoryId)
      ?.sections.filter((s) => s.id !== sectionId) ?? [];
  if (!section) return null;

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <Link
          to="/help"
          className="mb-5 inline-flex min-h-6 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("help_all")}
        </Link>
        <HelpArticle section={section} />
        {others.length > 0 && (
          <nav aria-label={t("help_related")} className="mt-10 border-t pt-6">
            <h2 className="font-semibold">{t("help_related")}</h2>
            <ul className="mt-3 space-y-2">
              {others.map((s) => (
                <li key={s.id}>
                  <Link
                    to="/help/$categoryId/$sectionId"
                    params={{ categoryId, sectionId: s.id }}
                    className="text-primary hover:underline"
                  >
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <p className="mt-8 text-sm text-muted-foreground">
          {t("help_contact")}{" "}
          <a href={SUPPORT_MAILTO} className="font-medium text-primary hover:underline">
            {t("help_contact_link")}
          </a>
        </p>
      </main>
    </div>
  );
}
