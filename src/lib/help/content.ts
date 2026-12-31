// The help centre (/help): the shape, search and lookups. The texts are in sv.ts and en.ts, with
// identical ids and structure (tested). Swedish is primary. Describe only what the app really does,
// and update the section in the same PR as the feature. No secrets, internal hostnames or
// operations procedures: those belong in docs/.
import { HELP_EN } from "./en";
import { HELP_SV } from "./sv";

export type HelpBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "h"; text: string }
  | { type: "callout"; tone?: "info" | "warn" | "tip"; title?: string; text: string }
  | { type: "faq"; items: Array<{ q: string; a: string }> };

export type HelpSection = {
  id: string;
  title: string;
  summary: string;
  tags: string[];
  blocks: HelpBlock[];
};

export type HelpCategory = {
  id: string;
  title: string;
  sections: HelpSection[];
};

export type HelpLanguage = "sv" | "en";

/** The help language for an app language; Swedish when there is no translation. */
export function helpLanguage(code: string): HelpLanguage {
  return code === "en" ? "en" : "sv";
}

export const HELP_CONTENT: Record<HelpLanguage, HelpCategory[]> = { sv: HELP_SV, en: HELP_EN };

export function findSection(
  language: HelpLanguage,
  categoryId: string,
  sectionId: string,
): HelpSection | undefined {
  return HELP_CONTENT[language]
    .find((c) => c.id === categoryId)
    ?.sections.find((s) => s.id === sectionId);
}

export function faqItems(section: HelpSection): Array<{ q: string; a: string }> {
  return section.blocks.flatMap((b) => (b.type === "faq" ? b.items : []));
}

export type HelpSearchEntry = {
  anchor: string;
  title: string;
  summary: string;
  tags: string[];
  text: string;
};

export function sectionAnchor(categoryId: string, sectionId: string): string {
  return `${categoryId}--${sectionId}`;
}

export function blockText(block: HelpBlock): string {
  switch (block.type) {
    case "p":
    case "h":
      return block.text;
    case "ul":
    case "ol":
      return block.items.join(" ");
    case "callout":
      return `${block.title ?? ""} ${block.text}`.trim();
    case "faq":
      return block.items.map((i) => `${i.q} ${i.a}`).join(" ");
  }
}

export function buildSearchIndex(categories: HelpCategory[]): HelpSearchEntry[] {
  return categories.flatMap((category) =>
    category.sections.map((section) => ({
      anchor: sectionAnchor(category.id, section.id),
      title: section.title,
      summary: section.summary,
      tags: section.tags,
      text: section.blocks.map(blockText).join(" "),
    })),
  );
}

/** Best match first; every word must occur. Empty for queries under 2 characters. */
export function searchHelp(index: HelpSearchEntry[], query: string): HelpSearchEntry[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const terms = q.split(/\s+/);
  return index
    .map((entry) => {
      const title = entry.title.toLowerCase();
      const tags = entry.tags.join(" ").toLowerCase();
      const rest = `${entry.summary} ${entry.text}`.toLowerCase();
      let score = 0;
      for (const term of terms) {
        const hit =
          (title.includes(term) ? 5 : 0) +
          (tags.includes(term) ? 3 : 0) +
          (rest.includes(term) ? 1 : 0);
        if (hit === 0) return { entry, score: 0 };
        score += hit;
      }
      return { entry, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.entry);
}
