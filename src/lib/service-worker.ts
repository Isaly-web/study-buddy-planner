// Copied from Coop Chronicle (the Foundation's reference implementation); only names, icons and
// paths differ. Source of the service worker served at /sw.js (src/routes/sw[.]js.ts). Plain JS in a string so it
// needs no extra build step or dependency. The version is the deployment id: every deploy changes
// the script, so the browser installs a new worker and the app offers a reload (see pwa-update.ts).
//
// Caching is deliberately narrow, for privacy on shared devices and so data is never stale:
// - Pages (navigations) always go to the network. Offline, or when the network has not answered
//   within NAVIGATION_TIMEOUT_MS, the precached /offline.html is shown. Signed-in HTML is never
//   stored.
// - Hashed build assets (/assets/*) are cache-first (their names change with their content).
// - Brand icons and the favicon are stale-while-revalidate.
// - Everything else (API routes, server functions, Supabase, other origins, non-GET) is untouched.

import { APP_NAME } from "@/lib/app-config";

export const OFFLINE_URL = "/offline.html";
export const NAVIGATION_TIMEOUT_MS = 10000;

export function buildServiceWorker(version: string): string {
  const v = JSON.stringify(version);
  return `"use strict";
const VERSION = ${v};
const CACHE = "study-buddy-planner-static-" + VERSION;
const OFFLINE_URL = ${JSON.stringify(OFFLINE_URL)};
const PRECACHE = [OFFLINE_URL, "/icon-192.png", "/favicon-32x32.png"];
const MAX_ENTRIES = 150;
const NAVIGATION_TIMEOUT_MS = ${NAVIGATION_TIMEOUT_MS};

self.addEventListener("install", (event) => {
  // No skipWaiting here: a new version waits until the user accepts the reload prompt.
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith("study-buddy-planner-") && k !== CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - MAX_ENTRIES; i++) await cache.delete(keys[i]);
}

async function store(request, response) {
  if (!response || !response.ok || response.type !== "basic") return;
  const cache = await caches.open(CACHE);
  await cache.put(request, response);
  await trim(cache);
}

async function cacheFirst(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  store(request, res.clone());
  return res;
}

// The network's answer, or the offline page if the request fails or hangs. A late answer is
// dropped: the offline page is already showing and offers its own way back.
function navigate(request) {
  return new Promise((resolve) => {
    let settled = false;
    const offline = () => caches.match(OFFLINE_URL).then((hit) => hit || Response.error());
    const finish = (value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = setTimeout(() => finish(offline()), NAVIGATION_TIMEOUT_MS);
    fetch(request).then(finish, () => finish(offline()));
  });
}

async function staleWhileRevalidate(request) {
  const hit = await caches.match(request);
  const net = fetch(request)
    .then((res) => {
      store(request, res.clone());
      return res;
    })
    .catch(() => hit);
  return hit || net;
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(navigate(req));
    return;
  }
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(cacheFirst(req));
    return;
  }
  if (/^\\/[^/]+\\.(png|ico|svg)$/.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(req));
  }
});

// Push: shows a notification from a JSON payload { title, body, url, tag } sent by the server
// (nothing sends push yet). Only same-origin URLs open.
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || ${JSON.stringify(APP_NAME)}, {
      body: data.body || "",
      icon: "/icon-192.png",
      badge: "/favicon-32x32.png",
      // The same tag replaces an earlier notification for the same event instead of stacking.
      tag: typeof data.tag === "string" ? data.tag : undefined,
      data: { url: data.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  let target = "/dashboard";
  try {
    const u = new URL((event.notification.data && event.notification.data.url) || "/dashboard", self.location.origin);
    if (u.origin === self.location.origin) target = u.pathname + u.search + u.hash;
  } catch (e) {}
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ("focus" in c) {
          if ("navigate" in c) c.navigate(target).catch(() => {});
          return c.focus();
        }
      }
      return self.clients.openWindow(target);
    }),
  );
});
`;
}
