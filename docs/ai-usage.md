# AI usage and quotas

Follows "AI usage and quotas" in the
[Isaly App Foundation](https://github.com/Isaly-web/isaly-app-foundation/blob/main/FOUNDATION.md).

| What                                             | Where                                                    |
| ------------------------------------------------ | -------------------------------------------------------- |
| Features and monthly limits, the only definition | `src/lib/ai-plan.ts`                                     |
| The one entry to Anthropic and OpenAI            | `src/lib/ai-gateway.server.ts`                           |
| Atomic reservation, usage records                | `supabase/migrations/20261231120000_ai_usage.sql`        |
| Usage on the account page, notes next to AI      | `src/components/AiUsage.tsx`, `src/lib/ai-usage.ts`      |
| Error codes and their texts                      | `src/lib/ai-errors.ts`, `ai_error.*` in the dictionaries |
| Events `ai_call` and `ai_quota_denied`           | `src/lib/ai-telemetry.server.ts`                         |
| Tests against a real database (CI job "db")      | `scripts/db/verify-ai-usage.sh`                          |

Isaly decided the limits on 2027-01-01, sized for unpaid (beta) use. The help centre and the
account page read them from the same file, so changing them there is enough.

## Settings

Server-side environment variables; none is prefixed with `VITE_`.

- `SUPABASE_SERVICE_ROLE_KEY`: required. Without it every AI request is refused.
- `ANTHROPIC_API_KEY` (text), `OPENAI_API_KEY` (read-aloud audio).
- `ANTHROPIC_MODEL_<FEATURE>`, then `ANTHROPIC_MODEL`, then the default in the gateway.
  `OPENAI_MODEL_LESSON_AUDIO` / `OPENAI_MODEL` do the same for audio. `<FEATURE>` is a name from
  `ai-plan.ts` in capitals.
- `AI_DAILY_REQUEST_LIMIT` (500) and `AI_REQUESTS_PER_MINUTE_LIMIT` (30): the whole app's budget.
  `0` switches AI off.

## Deploy order

1. Set `SUPABASE_SERVICE_ROLE_KEY` in the hosting project.
2. Apply the migration. It changes nothing for the code already running.
3. Deploy the code.

In any other order AI answers "not available" until all three are done; the rest of the app works.
To go back: revert the code, then run `docs/ai-usage-rollback.sql`.

## Known gaps

- `gpt-4o-mini-tts` (read-aloud audio) is not in the Foundation's shared price table, so its
  `estimated_cost_usd` is null. The price of `claude-haiku-4-5-20251001` is there but not confirmed.
- There is no admin view for cost per user or for changing limits without a deploy.
