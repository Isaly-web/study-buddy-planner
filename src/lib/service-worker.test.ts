import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { APP_NAME, pageTitle } from "./app-config";
import { Route } from "../routes/sw[.]js";
import { NAVIGATION_TIMEOUT_MS, OFFLINE_URL, buildServiceWorker } from "./service-worker";

const ORIGIN = "https://study.buddy.planner.isaly.se";
type Listener = (event: Record<string, unknown>) => void;

// Runs the worker script against a fake `self` and returns its event listeners.
function loadWorker(
  overrides: Record<string, unknown> = {},
  fetchImpl: () => Promise<unknown> = () => Promise.reject(new Error("offline")),
  setTimer: (fn: () => void, ms: number) => unknown = () => 0,
) {
  const listeners: Record<string, Listener> = {};
  const offlinePage = { offline: true };
  const self = {
    location: { origin: ORIGIN },
    addEventListener: (type: string, fn: Listener) => (listeners[type] = fn),
    ...overrides,
  };
  const caches = {
    match: (u: unknown) => Promise.resolve(u === OFFLINE_URL ? offlinePage : undefined),
    open: () => Promise.resolve({}),
  };
  new Function("self", "caches", "fetch", "setTimeout", "clearTimeout", buildServiceWorker("t"))(
    self,
    caches,
    fetchImpl,
    setTimer,
    () => {},
  );
  return { listeners, offlinePage };
}

function handled(url: string, init: { method?: string; mode?: string } = {}): boolean {
  let responded = false;
  loadWorker().listeners.fetch({
    request: { url, method: init.method ?? "GET", mode: init.mode ?? "cors" },
    respondWith: (p: Promise<unknown>) => {
      responded = true;
      p.catch(() => {});
    },
  });
  return responded;
}

describe("service worker", () => {
  it("never touches API routes, server functions, other origins or non-GET requests", () => {
    expect(handled(`${ORIGIN}/api/v1/feedback`)).toBe(false);
    expect(handled(`${ORIGIN}/_serverFn/abc`)).toBe(false);
    expect(handled("https://example.supabase.co/rest/v1/feedback")).toBe(false);
    expect(handled(`${ORIGIN}/assets/app.js`, { method: "POST" })).toBe(false);
    expect(handled(`${ORIGIN}/api/icon.png`)).toBe(false);
  });

  it("handles pages, build assets and brand icons", () => {
    expect(handled(`${ORIGIN}/dashboard`, { mode: "navigate" })).toBe(true);
    expect(handled(`${ORIGIN}/assets/index-abc.js`)).toBe(true);
    expect(handled(`${ORIGIN}/icon-192.png`)).toBe(true);
  });

  it("changes with the version, so every deploy installs a new worker", () => {
    expect(buildServiceWorker("a")).not.toBe(buildServiceWorker("b"));
  });

  it("shows the offline page when a page load fails or hangs", async () => {
    const navigate = (fetchImpl: () => Promise<unknown>) => {
      const timers: Array<() => void> = [];
      const { listeners, offlinePage } = loadWorker({}, fetchImpl, (fn, ms) => {
        expect(ms).toBe(NAVIGATION_TIMEOUT_MS);
        return timers.push(fn);
      });
      let response: unknown;
      listeners.fetch({
        request: { url: `${ORIGIN}/dashboard`, method: "GET", mode: "navigate" },
        respondWith: (p: unknown) => (response = p),
      });
      return { response, offlinePage, timers };
    };
    const failed = navigate(() => Promise.reject(new TypeError("Failed to fetch")));
    expect(await failed.response).toBe(failed.offlinePage);
    const hung = navigate(() => new Promise(() => {}));
    hung.timers.forEach((fn) => fn());
    expect(await hung.response).toBe(hung.offlinePage);
    expect(existsSync(`public${OFFLINE_URL}`)).toBe(true);
  });

  it("a notification opens only same-origin URLs", async () => {
    const opened: string[] = [];
    const { listeners } = loadWorker({
      clients: {
        matchAll: () => Promise.resolve([]),
        openWindow: (u: string) => Promise.resolve(opened.push(u)),
      },
    });
    for (const url of ["/dashboard?x=1", "https://evil.example/a"]) {
      let done: unknown;
      listeners.notificationclick({
        notification: { close: () => {}, data: { url } },
        waitUntil: (p: unknown) => (done = p),
      });
      await done;
    }
    expect(opened).toEqual(["/dashboard?x=1", "/dashboard"]);
  });

  it("is served at /sw.js as uncached JavaScript", async () => {
    const handlers = Route.options.server?.handlers as unknown as { GET: () => Promise<Response> };
    const res = await handlers.GET();
    expect(res.headers.get("Content-Type")).toContain("javascript");
    expect(res.headers.get("Cache-Control")).toBe("no-cache");
  });
});

describe("web app manifest", () => {
  const manifest = JSON.parse(readFileSync("public/site.webmanifest", "utf8"));
  const pngSize = (file: string) => {
    const png = readFileSync(file);
    return `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
  };

  it("has the fields installation needs", () => {
    for (const key of ["name", "short_name", "id", "start_url"]) expect(manifest[key]).toBeTruthy();
    expect(manifest.display).toBe("standalone");
  });

  it("uses the app's name, as the offline page does", () => {
    expect(manifest.name.split(" – ")[0]).toBe(APP_NAME);
    expect(manifest.short_name).toBe(APP_NAME);
    expect(APP_NAME.length).toBeLessThanOrEqual(12);
    expect(readFileSync(`public${OFFLINE_URL}`, "utf8")).toContain(pageTitle("Offline"));
  });

  it("lists 192 and 512 px icons with the size they claim", () => {
    const sizes = manifest.icons.map((i: { sizes: string }) => i.sizes);
    expect(sizes).toEqual(expect.arrayContaining(["192x192", "512x512"]));
    for (const i of manifest.icons) expect(pngSize(`public${i.src}`)).toBe(i.sizes);
  });
});
