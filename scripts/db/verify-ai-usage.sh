#!/usr/bin/env bash
# Tests the AI usage migration against a real, local, throw-away PostgreSQL (CI job "db"), including
# concurrent calls. Connection from PGHOST/PGUSER/PGPASSWORD/PGPORT. Uses its own database.
set -euo pipefail
cd "$(dirname "$0")/../.."

case "${PGHOST:-}" in
  localhost | 127.0.0.1 | /*) ;;
  *) echo "Refusing: PGHOST must be a local server." >&2; exit 1 ;;
esac

DB="ai_usage_check_$$"
psql -qX -d postgres -c "create database $DB"
P=(psql -qXAt -v ON_ERROR_STOP=1 -d "$DB")
migration=20261231120000_ai_usage.sql

expect() { # name, actual, expected
  if [ "$2" != "$3" ]; then echo "FAILED: $1: got '$2', expected '$3'" >&2; exit 1; fi
  echo "ok: $1"
}

"${P[@]}" -f scripts/db/ai-usage-stubs.sql
"${P[@]}" -f "supabase/migrations/$migration"
expect "drift check" "$("${P[@]}" -f "supabase/checks/$migration")" t
"${P[@]}" -f scripts/db/ai-usage-checks.sql
echo "ok: allowance, privileges and deletion rules"

# reserve <user number> <feature> <monthly limit> <per minute>
reserve() {
  "${P[@]}" -c "select study_buddy_planner.reserve_ai_call(gen_random_uuid(),
    '00000000-0000-0000-0000-00000000000$1', '$2', 'beta', $3, 1000, $4)->>'result'"
}
count_ok() { grep -c '^ok$' || true; }

expect "40 concurrent calls, 7 allowed" \
  "$(for _ in $(seq 40); do reserve 1 same 7 1000 & done | count_ok)" 7
"${P[@]}" -c "truncate study_buddy_planner.ai_request_log"
expect "40 concurrent calls by two people, global budget 12" \
  "$(for i in $(seq 40); do reserve $((i % 2 + 1)) "f$i" 7 12 & done | count_ok)" 12

"${P[@]}" -f docs/ai-usage-rollback.sql
expect "rollback" "$("${P[@]}" -c \
  "select count(*) from pg_class where relkind = 'r' and relname like 'ai\_%'")" 0
psql -qX -d postgres -c "drop database $DB" \
  -c "drop role anon" -c "drop role authenticated" -c "drop role service_role"
