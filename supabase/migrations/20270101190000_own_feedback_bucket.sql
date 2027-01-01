-- Isaly App Foundation, "Shared account": each app owns only its own storage bucket.
--
-- Studieplan stored feedback screenshots in `feedback-screenshots`, a bucket several Isaly apps
-- use with the same folder per user. "Radera mina uppgifter" therefore also removed screenshots
-- the person had sent from the other apps. This creates Studieplan's own private bucket.
--
-- Apply it BEFORE deploying the code that uses it, otherwise a screenshot cannot be uploaded and
-- "Radera mina uppgifter" may fail. It changes nothing for the code that is running.
-- The old bucket, its files and its policies belong to the other apps too and are not touched.
-- Rollback: docs/own-feedback-bucket-rollback.sql.
BEGIN;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('study-buddy-planner-feedback', 'study-buddy-planner-feedback', false, 5242880,
  ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);

CREATE POLICY "study_buddy_planner feedback: upload to own folder"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'study-buddy-planner-feedback'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "study_buddy_planner feedback: read own folder"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'study-buddy-planner-feedback'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "study_buddy_planner feedback: delete from own folder"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'study-buddy-planner-feedback'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

COMMIT;
