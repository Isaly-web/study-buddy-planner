-- Rollback for supabase/migrations/20261231120000_ai_usage.sql. Revert the code first: it refuses
-- every AI request without these functions. Deletes the usage records, nothing else.
BEGIN;

-- delete_account_app_data() as in 20261105120000_delete_account_app_data.sql.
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

DROP FUNCTION IF EXISTS
  study_buddy_planner.reserve_ai_call(UUID, UUID, TEXT, TEXT, INTEGER, INTEGER, INTEGER);
DROP FUNCTION IF EXISTS study_buddy_planner.reserve_ai_request(TEXT, INTEGER, INTEGER);
DROP TABLE IF EXISTS study_buddy_planner.ai_usage;
DROP TABLE IF EXISTS study_buddy_planner.ai_request_log;

COMMIT;
