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
- There is no admin view for cost per user or for changing limits without a deploy. See the proposal
  below.

## Proposal: cost and limits for the owner (not decided)

The Foundation asks for a proposal where an app has no admin tooling.

1. **Cost and use per model and feature:** use Analytics Hub, which already receives `ai_call` with
   tokens and estimated cost. Nothing to build here.
2. **Use per person:** a read-only query on `ai_usage`, run by the owner in the Supabase SQL editor.
   Enough while the app is in beta; it shows account ids, never what anyone wrote.
3. **Limits:** keep them in `ai-plan.ts`. A change is a small pull request, and the help centre and the
   account page follow. Move them to a table with an admin page only when there is a paid plan or the
   limits change more than about once a month.

```sql
select user_id, feature, model, count(*) as calls, sum(total_tokens) as tokens
from study_buddy_planner.ai_usage
where status = 'succeeded' and created_at >= date_trunc('month', now(), 'UTC')
group by 1, 2, 3
order by tokens desc nulls last;
```
