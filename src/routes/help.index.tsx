import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PublicHeader } from "@/components/PublicHeader";
import { Input } from "@/components/ui/input";
import { SUPPORT_MAILTO } from "@/lib/app-config";
import {
  HELP_CONTENT,
  buildSearchIndex,
  helpLanguage,
  searchHelp,
  sectionAnchor,
} from "@/lib/help/content";
import { useTranslation } from "@/lib/i18n";
import { publicPageHead } from "@/lib/public-pages";

// Public, so the articles can be found by search and read before signing in.
export const Route = createFileRoute("/help/")({
  head: () => publicPageHead("/help"),
  component: HelpPage,
});

function HelpPage() {
  const { t, language } = useTranslation();
  const [query, setQuery] = useState("");
  const categories = HELP_CONTENT[helpLanguage(language)];
  const index = useMemo(() => buildSearchIndex(categories), [categories]);
  const searching = query.trim().length >= 2;
  const results = searchHelp(index, query);

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight">{t("help")}</h1>
        <p className="mt-1 text-muted-foreground">{t("help_intro")}</p>
        <Input
          type="search"
          className="mt-5 bg-card"
          aria-label={t("help_search")}
          placeholder={t("help_search")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        {searching ? (
          <section className="mt-6" aria-live="polite">
            <h2 className="mb-3 text-lg font-semibold">{t("help_results")}</h2>
            {results.length === 0 ? (
              <p className="text-muted-foreground">{t("help_no_results")}</p>
            ) : (
              <ul className="space-y-3">
                {results.map((r) => (
                  <SectionCard key={r.anchor} {...r} />
                ))}
              </ul>
            )}
          </section>
        ) : (
          <>
            <nav aria-label={t("help_topics")} className="mt-5 flex flex-wrap gap-2">
              {categories.map((c) => (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  className="rounded-full border bg-card px-3 py-1.5 text-sm hover:border-primary"
                >
                  {c.title}
                </a>
              ))}
            </nav>
            {categories.map((c) => (
              <section key={c.id} id={c.id} className="mt-8 scroll-mt-4">
                <h2 className="mb-3 text-lg font-semibold">{c.title}</h2>
                <ul className="space-y-3">
                  {c.sections.map((s) => (
                    <SectionCard
                      key={s.id}
                      anchor={sectionAnchor(c.id, s.id)}
                      title={s.title}
                      summary={s.summary}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}

        <p className="mt-10 text-sm text-muted-foreground">
          {t("help_contact")}{" "}
          <a href={SUPPORT_MAILTO} className="font-medium text-primary hover:underline">
            {t("help_contact_link")}
          </a>
        </p>
      </main>
    </div>
  );
}

function SectionCard({
  anchor,
  title,
  summary,
}: {
  anchor: string;
  title: string;
  summary: string;
}) {
  const [categoryId = "", sectionId = ""] = anchor.split("--");
  return (
    <li id={anchor} className="scroll-mt-4 rounded-xl border bg-card target:border-primary">
      <Link
        to="/help/$categoryId/$sectionId"
        params={{ categoryId, sectionId }}
        className="block rounded-xl p-4 hover:bg-muted/40"
      >
        <span className="font-medium">{title}</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">{summary}</span>
      </Link>
    </li>
  );
}
