-- The policies, not the bucket: a read-only role may not see rows in storage.buckets. Joined by
-- name because 'storage.objects'::regclass needs USAGE on the schema, which that role lacks.
select count(*) = 3
from pg_policy p
join pg_class c on c.oid = p.polrelid
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'storage' and c.relname = 'objects'
  and p.polname in (
    'study_buddy_planner feedback: upload to own folder',
    'study_buddy_planner feedback: read own folder',
    'study_buddy_planner feedback: delete from own folder'
  );
