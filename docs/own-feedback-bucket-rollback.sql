-- ROLLBACK for 20270101190000_own_feedback_bucket.sql. Run as role postgres, after the code that
-- uses the bucket has been reverted. Deletes no files: empty and remove the bucket
-- `study-buddy-planner-feedback` in the Supabase dashboard if it is no longer wanted.
BEGIN;
DROP POLICY IF EXISTS "study_buddy_planner feedback: upload to own folder" ON storage.objects;
DROP POLICY IF EXISTS "study_buddy_planner feedback: read own folder" ON storage.objects;
DROP POLICY IF EXISTS "study_buddy_planner feedback: delete from own folder" ON storage.objects;
COMMIT;
