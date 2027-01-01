// Public pages and search engines (Isaly App Foundation, "Public pages and discoverability"): one
// list that the sitemap, the page heads and the noindex rule all follow. Help articles are added
// from the help content, so a new article is in the sitemap by itself.
import { APP_NAME, pageTitle } from "@/lib/app-config";
import { HELP_CONTENT, faqItems, findSection } from "@/lib/help/content";

export const SITE_URL = "https://study.buddy.planner.isaly.se";
export const OG_IMAGE = `${SITE_URL}/og-image.png`;

export const PUBLIC_PAGES = {
  "/": {
    title: `${APP_NAME} – plugga inför prov, dag för dag`,
    description:
      "Berätta vad provet handlar om så får du en plan för varje dag fram till provdagen, med övningar på E-, C- och A-nivå, glosor och genomgångar.",
  },
  "/help": {
    title: pageTitle("Hjälp"),
    description:
      "Så fungerar Studieplan: skapa en studieplan inför prov, öva med AI, träna glosor och dela planen med en vuxen.",
  },
  "/privacy": {
    title: pageTitle("Integritetspolicy"),
    description: "Hur Studieplan behandlar personuppgifter.",
  },
  "/terms": {
    title: pageTitle("Användarvillkor"),
    description: "Villkor för att använda Studieplan.",
  },
} as const;

export type PublicPath = keyof typeof PUBLIC_PAGES;

export function helpPath(categoryId: string, sectionId: string): string {
  return `/help/${categoryId}/${sectionId}`;
}

/** Every public URL, in sitemap order. */
export function publicPaths(): string[] {
  return [
    ...Object.keys(PUBLIC_PAGES),
    ...HELP_CONTENT.sv.flatMap((c) => c.sections.map((s) => helpPath(c.id, s.id))),
  ];
}

const PUBLIC = new Set(publicPaths());

/** Every path that is not a listed public page or a static file stays out of search engines:
 * signed-in pages, /auth, shared links, API routes and server functions. */
export function isNoindexPath(pathname: string): boolean {
  if (pathname.startsWith("/api/") || pathname.startsWith("/_serverFn/")) return true;
  if (PUBLIC.has(pathname)) return false;
  return !/^\/[^/]+\.[a-z0-9]+$|^\/assets\//i.test(pathname);
}

/** True when the response must carry X-Robots-Tag: noindex. Previews and any other host than
 * production are never indexed. */
export function isNoindexUrl(url: URL): boolean {
  return url.host !== new URL(SITE_URL).host || isNoindexPath(url.pathname);
}

function head(path: string, title: string, description: string) {
  const url = `${SITE_URL}${path}`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:site_name", content: APP_NAME },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "sv_SE" },
      { property: "og:url", content: url },
      { property: "og:image", content: OG_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: OG_IMAGE },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export function publicPageHead(path: PublicPath) {
  const { title, description } = PUBLIC_PAGES[path];
  return head(path, title, description);
}

export function helpArticleHead(categoryId: string, sectionId: string) {
  const section = findSection("sv", categoryId, sectionId);
  if (!section) return { meta: [{ title: pageTitle("Hjälp") }] };
  const faq = faqItems(section);
  return {
    ...head(helpPath(categoryId, sectionId), pageTitle(section.title), section.summary),
    scripts: faq.length
      ? [
          jsonLd({
            "@type": "FAQPage",
            mainEntity: faq.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        ]
      : [],
  };
}

export function jsonLd(data: Record<string, unknown>) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(
      /</g,
      "\\u003c",
    ),
  };
}

export function sitemapXml(): string {
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...publicPaths().map((path) => `  <url>\n    <loc>${SITE_URL}${path}</loc>\n  </url>`),
    `</urlset>`,
    ``,
  ].join("\n");
}
