import { createFileRoute } from "@tanstack/react-router";
import { aiErrorCode } from "@/lib/ai-errors";

const VOICE = "alloy";
const HTTP_STATUS = {
  not_in_plan: 403,
  used_up: 429,
  busy: 429,
  unavailable: 503,
  failed: 502,
  unreadable: 502,
} as const;

export const Route = createFileRoute("/api/lesson-audio")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Require an authenticated Supabase user: the call counts against their AI allowance.
        const auth = request.headers.get("authorization") ?? "";
        const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
        if (!token) return new Response("Unauthorized", { status: 401 });
        let userId: string;
        try {
          const { createClient } = await import("@supabase/supabase-js");
          const sb = createClient(
            process.env.SUPABASE_URL!,
            process.env.SUPABASE_PUBLISHABLE_KEY!,
            { auth: { persistSession: false, autoRefreshToken: false } },
          );
          const { data, error } = await sb.auth.getUser(token);
          if (error || !data.user) return new Response("Unauthorized", { status: 401 });
          userId = data.user.id;
        } catch {
          return new Response("Unauthorized", { status: 401 });
        }

        let body: { text?: unknown };
        try {
          body = await request.json();
        } catch {
          return new Response("Bad request", { status: 400 });
        }
        const text = typeof body?.text === "string" ? body.text.trim() : "";
        if (!text) return new Response("Missing text", { status: 400 });
        if (text.length > 4000) return new Response("Text too long", { status: 400 });

        try {
          const { streamAiSpeech } = await import("@/lib/ai-gateway.server");
          const stream = await streamAiSpeech({ userId, text, voice: VOICE });
          return new Response(stream, { headers: { "Content-Type": "text/event-stream" } });
        } catch (err) {
          const code = aiErrorCode(err) ?? "failed";
          return Response.json({ error: code }, { status: HTTP_STATUS[code] });
        }
      },
    },
  },
});
