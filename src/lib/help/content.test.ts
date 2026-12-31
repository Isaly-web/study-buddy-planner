import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AI_FEATURES, AI_MONTHLY_QUOTA } from "@/lib/ai-plan";
import en from "@/lib/i18n/dictionaries/en.json";
import sv from "@/lib/i18n/dictionaries/sv.json";
import { HELP_CONTENT, blockText, buildSearchIndex, findSection, searchHelp } from "./content";

const LANGUAGES = ["sv", "en"] as const;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(name) && !name.includes(".test.") ? [path] : [];
  });
}

describe("help content", () => {
  it.each(LANGUAGES)("%s: anchors are unique and no text is empty", (lang) => {
    const index = buildSearchIndex(HELP_CONTENT[lang]);
    expect(new Set(index.map((e) => e.anchor)).size).toBe(index.length);
    for (const s of HELP_CONTENT[lang].flatMap((c) => c.sections)) {
      expect(s.title.trim() && s.summary.trim() && s.tags.length, s.id).toBeTruthy();
      expect(s.blocks.length, s.id).toBeGreaterThan(0);
      for (const b of s.blocks) {
        const texts =
          b.type === "faq"
            ? b.items.flatMap((i) => [i.q, i.a])
            : "items" in b
              ? b.items
              : [blockText(b)];
        expect(texts.length, s.id).toBeGreaterThan(0);
        for (const text of texts) expect(text.trim(), s.id).not.toBe("");
      }
    }
  });

  it("has the same structure in both languages", () => {
    const shape = (lang: (typeof LANGUAGES)[number]) =>
      HELP_CONTENT[lang].map((c) => ({
        id: c.id,
        sections: c.sections.map((s) => ({
          id: s.id,
          blocks: s.blocks.map((b) => [
            b.type,
            "items" in b ? b.items.length : 0,
            b.type === "callout" ? [b.tone, !!b.title] : null,
          ]),
        })),
      }));
    expect(shape("en")).toEqual(shape("sv"));
  });

  it("shows the limits that are enforced", () => {
    for (const lang of LANGUAGES) {
      const text = findSection(lang, "ai", "anvandning")!.blocks.map(blockText).join(" ");
      for (const feature of AI_FEATURES) {
        expect(text).toContain(`: ${AI_MONTHLY_QUOTA.beta[feature]}`);
      }
    }
  });

  it("every HelpHint topic is an existing section", () => {
    const anchors = new Set(buildSearchIndex(HELP_CONTENT.sv).map((e) => e.anchor));
    const topics = sourceFiles("src").flatMap((f) =>
      [...readFileSync(f, "utf8").matchAll(/topic="([^"]+)"/g)].map((m) => m[1]!),
    );
    expect(topics.length).toBeGreaterThan(0);
    for (const topic of topics) expect(anchors.has(topic), topic).toBe(true);
  });

  it("finds sections by title first and needs every word", () => {
    const index = buildSearchIndex(HELP_CONTENT.sv);
    expect(searchHelp(index, "glosor")[0]!.anchor).toBe("ova--glosor");
    expect(searchHelp(index, "LÖSENORD")[0]!.anchor).toBe("konto--logga-in");
    expect(searchHelp(index, "glosor xyzzy")).toEqual([]);
    expect(searchHelp(index, "g")).toEqual([]);
  });
});

describe("app texts", () => {
  it("exist in Swedish and English", () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(sv).sort());
  });

  it("every literal key used in the code exists", () => {
    const used = sourceFiles("src").flatMap((f) =>
      [...readFileSync(f, "utf8").matchAll(/\bt\(\s*"([^"]+)"/g)].map((m) => m[1]!),
    );
    expect(used.filter((k) => !(k in sv))).toEqual([]);
  });
});
