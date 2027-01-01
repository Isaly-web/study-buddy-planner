import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { APP_NAME } from "./app-config";
import { HELP_CONTENT } from "./help/content";
import {
  PUBLIC_PAGES,
  SITE_URL,
  helpArticleHead,
  isNoindexPath,
  isNoindexUrl,
  publicPageHead,
  publicPaths,
  sitemapXml,
} from "./public-pages";

describe("search engine rules", () => {
  it("indexes only the public pages and static files", () => {
    for (const p of [...publicPaths(), "/og-image.png", "/sitemap.xml", "/assets/a.js"]) {
      expect(isNoindexPath(p), p).toBe(false);
    }
    for (const p of [
      "/auth",
      "/reset-password",
      "/dashboard",
      "/account",
      "/exam/1",
      "/shared/abc",
      "/shared/abc.def",
      "/api/public/track",
      "/_serverFn/x",
      "/help/x/y",
    ]) {
      expect(isNoindexPath(p), p).toBe(true);
    }
  });

  it("never indexes another host than production", () => {
    expect(isNoindexUrl(new URL(`${SITE_URL}/`))).toBe(false);
    expect(isNoindexUrl(new URL("https://preview.vercel.app/"))).toBe(true);
  });

  it("the sitemap lists every public page and every help article", () => {
    const locs = [...sitemapXml().matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual(publicPaths().map((p) => SITE_URL + p));
    const articles = HELP_CONTENT.sv.flatMap((c) => c.sections).length;
    expect(locs).toHaveLength(Object.keys(PUBLIC_PAGES).length + articles);
  });

  it("robots.txt names the sitemap and disallows every signed-in page", () => {
    const robots = readFileSync("public/robots.txt", "utf8");
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    const disallowed = [...robots.matchAll(/^Disallow: (\S+)$/gm)].map((m) => m[1]!);
    const pages = readdirSync("src/routes/_authenticated")
      .filter((f) => f !== "route.tsx")
      .map((f) => "/" + f.replace(/\.tsx$/, "").replaceAll(".", "/"));
    for (const page of [...pages, "/auth", "/reset-password", "/shared/x", "/api/x"]) {
      expect(
        disallowed.some((d) => page.startsWith(d)),
        page,
      ).toBe(true);
    }
    for (const page of publicPaths()) {
      expect(
        disallowed.some((d) => page.startsWith(d)),
        page,
      ).toBe(false);
    }
  });

  it("each public page has its own title, description, canonical and an image that exists", () => {
    const heads = [
      ...(Object.keys(PUBLIC_PAGES) as Array<keyof typeof PUBLIC_PAGES>).map(publicPageHead),
      ...HELP_CONTENT.sv.flatMap((c) => c.sections.map((s) => helpArticleHead(c.id, s.id))),
    ] as Array<ReturnType<typeof publicPageHead>>;
    const values = (pick: (h: (typeof heads)[number]) => unknown) =>
      new Set(heads.map((h) => JSON.stringify(pick(h)))).size;
    expect(values((h) => h.meta[0])).toBe(heads.length);
    expect(values((h) => h.meta[1])).toBe(heads.length);
    expect(values((h) => h.links)).toBe(heads.length);
    for (const h of heads) {
      expect(h.meta).toContainEqual({ property: "og:site_name", content: APP_NAME });
      expect(h.meta[0]).toEqual({ title: expect.stringContaining(APP_NAME) });
    }
    const png = readFileSync("public/og-image.png");
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    expect(existsSync("public/offline.html")).toBe(true);
  });
});
