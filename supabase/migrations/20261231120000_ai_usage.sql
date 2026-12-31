-- AI usage and quotas (Isaly App Foundation). Used by src/lib/ai-gateway.server.ts through the
-- service role.
--
-- Apply it BEFORE deploying that code: the code reserves every AI call with reserve_ai_call() and
-- fails closed, so without this migration every AI feature answers "AI unavailable" (the rest of
-- the app is unaffected). Applying it first changes nothing for the code that is running.
--
-- 1. ai_usage: one row per AI call with its outcome. Only 'reserved' and 'succeeded' count against
--    the allowance. Never a prompt, an answer or provider error text.
-- 2. ai_request_log: one row per request allowed to be sent, without user, for the app's global
--    budget. Deleting one's data therefore never frees up the global budget.
-- 3. reserve_ai_call(): decides atomically (advisory locks) whether one more call fits in the
--    person's monthly allowance (calendar month, UTC) and in the global budget. A reservation
--    that is never finished expires after 5 minutes and stops counting.
-- 4. delete_account_app_data() also deletes the person's ai_usage rows.
--
-- Rollback: docs/ai-usage-rollback.sql.
BEGIN;

CREATE TABLE study_buddy_planner.ai_usage (
  request_id UUID NOT NULL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  feature TEXT NOT NULL CHECK (length(feature) BETWEEN 1 AND 64),
  tier TEXT NOT NULL CHECK (length(tier) BETWEEN 1 AND 32),
  status TEXT NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved', 'succeeded', 'failed')),
  model TEXT CHECK (length(model) <= 64),
  input_tokens INTEGER CHECK (input_tokens >= 0),
  output_tokens INTEGER CHECK (output_tokens >= 0),
  reasoning_tokens INTEGER CHECK (reasoning_tokens >= 0),
  total_tokens INTEGER CHECK (total_tokens >= 0),
  attempts SMALLINT NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  error_reason TEXT CHECK (length(error_reason) <= 64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ
);
CREATE INDEX ai_usage_user_feature_created_idx
  ON study_buddy_planner.ai_usage (user_id, feature, created_at DESC);

CREATE TABLE study_buddy_planner.ai_request_log (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  feature TEXT NOT NULL
);
CREATE INDEX ai_request_log_created_at_idx
  ON study_buddy_planner.ai_request_log (created_at DESC);

-- Server-only: RLS on, no policies and no privileges for the API roles.
ALTER TABLE study_buddy_planner.ai_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_buddy_planner.ai_request_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON study_buddy_planner.ai_usage, study_buddy_planner.ai_request_log
  FROM PUBLIC, anon, authenticated;
GRANT ALL ON study_buddy_planner.ai_usage, study_buddy_planner.ai_request_log TO service_role;

-- One more request in the global budget? Returns 'ok' (and records it), 'minute' or 'daily'.
CREATE FUNCTION study_buddy_planner.reserve_ai_request(
  p_feature TEXT,
  p_daily_limit INTEGER,
  p_per_minute_limit INTEGER
) RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now TIMESTAMPTZ;
  v_minute INTEGER;
  v_day INTEGER;
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('study_buddy_planner.ai_request', 0)
  );
  v_now := pg_catalog.clock_timestamp();
  DELETE FROM study_buddy_planner.ai_request_log WHERE created_at < v_now - interval '2 days';
  SELECT count(*) FILTER (WHERE created_at > v_now - interval '60 seconds'), count(*)
    INTO v_minute, v_day
    FROM study_buddy_planner.ai_request_log
   WHERE created_at > v_now - interval '24 hours';
  IF p_daily_limit IS NULL OR v_day >= p_daily_limit THEN RETURN 'daily'; END IF;
  IF p_per_minute_limit IS NULL OR v_minute >= p_per_minute_limit THEN RETURN 'minute'; END IF;
  INSERT INTO study_buddy_planner.ai_request_log (created_at, feature) VALUES (v_now, p_feature);
  RETURN 'ok';
END;
$$;

-- One more call for this person? Returns {result, used}: 'ok', 'used_up', 'duplicate', or the
-- global budget's 'minute' / 'daily'. A row is written only for 'ok'.
CREATE FUNCTION study_buddy_planner.reserve_ai_call(
  p_request_id UUID,
  p_user_id UUID,
  p_feature TEXT,
  p_tier TEXT,
  p_limit INTEGER,
  p_daily_limit INTEGER,
  p_per_minute_limit INTEGER
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_now TIMESTAMPTZ;
  v_used INTEGER;
  v_budget TEXT;
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(
      'study_buddy_planner.ai_call:' || p_user_id::text || ':' || p_feature, 0
    )
  );
  -- Read after the lock: a call that waited must see the time it was let through.
  v_now := pg_catalog.clock_timestamp();

  IF EXISTS (SELECT 1 FROM study_buddy_planner.ai_usage WHERE request_id = p_request_id) THEN
    RETURN pg_catalog.jsonb_build_object('result', 'duplicate');
  END IF;

  UPDATE study_buddy_planner.ai_usage
     SET status = 'failed', error_reason = 'abandoned', finished_at = v_now
   WHERE user_id = p_user_id AND feature = p_feature AND status = 'reserved'
     AND created_at < v_now - interval '5 minutes';

  SELECT count(*) INTO v_used
    FROM study_buddy_planner.ai_usage
   WHERE user_id = p_user_id AND feature = p_feature
     AND created_at >= pg_catalog.date_trunc('month', v_now, 'UTC')
     AND status IN ('reserved', 'succeeded');
  IF p_limit IS NULL OR v_used >= p_limit THEN
    RETURN pg_catalog.jsonb_build_object('result', 'used_up', 'used', v_used);
  END IF;

  v_budget := study_buddy_planner.reserve_ai_request(p_feature, p_daily_limit, p_per_minute_limit);
  IF v_budget <> 'ok' THEN
    RETURN pg_catalog.jsonb_build_object('result', v_budget, 'used', v_used);
  END IF;

  INSERT INTO study_buddy_planner.ai_usage (request_id, user_id, feature, tier, created_at)
  VALUES (p_request_id, p_user_id, p_feature, p_tier, v_now);
  RETURN pg_catalog.jsonb_build_object('result', 'ok', 'used', v_used + 1);
END;
$$;

REVOKE ALL ON FUNCTION study_buddy_planner.reserve_ai_request(TEXT, INTEGER, INTEGER)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION
  study_buddy_planner.reserve_ai_call(UUID, UUID, TEXT, TEXT, INTEGER, INTEGER, INTEGER)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION study_buddy_planner.reserve_ai_request(TEXT, INTEGER, INTEGER)
  TO service_role;
GRANT EXECUTE ON FUNCTION
  study_buddy_planner.reserve_ai_call(UUID, UUID, TEXT, TEXT, INTEGER, INTEGER, INTEGER)
  TO service_role;

-- Same function as in 20261105120000_delete_account_app_data.sql, plus ai_usage.
CREATE OR REPLACE FUNCTION study_buddy_planner.delete_account_app_data()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = study_buddy_planner, pg_temp
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  DELETE FROM study_buddy_planner.ai_usage WHERE user_id = v_uid;
  DELETE FROM study_buddy_planner.vocabulary_attempts WHERE user_id = v_uid;
  DELETE FROM study_buddy_planner.exercise_attempts WHERE user_id = v_uid;
  -- Terms go with their set (ON DELETE CASCADE).
  DELETE FROM study_buddy_planner.vocabulary_sets WHERE user_id = v_uid;
  -- Topics and tasks go with their goal (ON DELETE CASCADE).
  DELETE FROM study_buddy_planner.exams WHERE user_id = v_uid;
  DELETE FROM study_buddy_planner.profiles WHERE id = v_uid;
END;
$$;

REVOKE ALL ON FUNCTION study_buddy_planner.delete_account_app_data() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION study_buddy_planner.delete_account_app_data() TO authenticated;

COMMIT;
