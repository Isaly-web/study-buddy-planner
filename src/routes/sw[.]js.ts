import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

import { buildServiceWorker } from "@/lib/service-worker";

// Vercel sets VERCEL_DEPLOYMENT_ID at runtime, so each deploy serves a new worker and installed
// apps are offered the update. Elsewhere (local preview) the version is fixed.
const VERSION = process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_GIT_COMMIT_SHA || "local";

export const Route = createFileRoute("/sw.js")({
  server: {
    handlers: {
      GET: async () =>
        new Response(buildServiceWorker(VERSION), {
          headers: {
            "Content-Type": "text/javascript; charset=utf-8",
            // Always revalidated, so a new deploy is picked up on the next update check.
            "Cache-Control": "no-cache",
          },
        }),
    },
  },
});
