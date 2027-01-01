-- The policies, not the bucket: a read-only role may not see rows in storage.buckets.
select count(*) = 3
from pg_policy p
where p.polrelid = 'storage.objects'::regclass
  and p.polname in (
    'study_buddy_planner feedback: upload to own folder',
    'study_buddy_planner feedback: read own folder',
    'study_buddy_planner feedback: delete from own folder'
  );
