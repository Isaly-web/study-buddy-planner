import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTranslation } from "@/lib/i18n";

// Small (i) button that explains a concept in place and links to the full help section.
// `topic` is an anchor from src/lib/help/content.ts, "<category>--<section>" (checked by test).
export function HelpHint({
  topic,
  title,
  children,
}: {
  topic: `${string}--${string}`;
  title: string;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const [categoryId = "", sectionId = ""] = topic.split("--");
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`${t("help_hint_label")} ${title}`}
          className="inline-flex size-6 items-center justify-center rounded-full align-middle text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Info className="size-4" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 text-sm font-normal">
        <div className="font-semibold">{title}</div>
        <p className="mt-1 text-muted-foreground">{children}</p>
        <Link
          to="/help/$categoryId/$sectionId"
          params={{ categoryId, sectionId }}
          className="mt-2 inline-block text-xs font-medium text-primary underline-offset-4 hover:underline"
        >
          {t("help_read_more")}
        </Link>
      </PopoverContent>
    </Popover>
  );
}
