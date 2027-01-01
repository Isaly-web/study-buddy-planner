# CLAUDE.md

Guidance for Claude Code when working in this repository: Studieplan (repo `study-buddy-planner`), an app on the Isaly App Foundation.

## Isaly App Foundation

The rules every Isaly app follows (shared account, sign-in, feedback and support, help centre, legal pages, installable app, email, webhooks, domains, analytics, PRs and CI) are kept in one place: [`FOUNDATION.md`](https://github.com/Isaly-web/isaly-app-foundation/blob/main/FOUNDATION.md) in `Isaly-web/isaly-app-foundation`. Read it before changing any of those areas, and fill in the Foundation checklist in `.github/pull_request_template.md` on every PR. **Do not copy the list into this file**: change it there.

Legal text is not ours to invent: a `<Todo>` marker on the privacy and terms pages stays until Isaly has supplied the fact behind it.

This project is connected to Lovable (see `AGENTS.md`): never rewrite published git history (no force-push, rebase or amend of pushed commits), and keep the connected branch in a working state.

## Where things are

- AI: every call goes through `src/lib/ai-gateway.server.ts`; limits per feature are in `src/lib/ai-plan.ts`. See `docs/ai-usage.md`.
- Help centre: `src/lib/help/{sv,en}.ts`, same structure in both. Update it in the same PR as the feature.
- A new public page goes in `src/lib/public-pages.ts` (sitemap, metadata, `noindex`); a new signed-in page in `public/robots.txt` (tested).
- Environment variable names: `.env.example`.

## Commands

CI (`.github/workflows/ci.yml`, on pull requests) runs these, all blocking:

```bash
bun install --frozen-lockfile   # bun.lock and package-lock.json must both match package.json (Vercel installs with npm)
bun run dev                     # vite dev
bun run build                   # vite build
bunx prettier --check .         # CI: formatting
bun run lint --max-warnings 0
bunx vitest run                 # tests
bunx tsc --noEmit -p .          # typecheck
scripts/db/verify-ai-usage.sh   # AI usage migration, needs a local PostgreSQL (PGHOST=localhost)
```
