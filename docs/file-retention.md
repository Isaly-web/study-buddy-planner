# Retention of uploaded files (backlog B3)

The only uploads are feedback screenshots, in this app's own private bucket
`study-buddy-planner-feedback`. They are sent once to the Feedback Hub as a signed URL valid for one
year, so files older than 12 months are deleted (age-based per file, not inactivity-based). **The period must be confirmed by a lawyer** — it is a `<Todo>`
on `/privacy`.

- `POST /api/public/hooks/purge-feedback-screenshots`, `Authorization: Bearer <SUPABASE_SERVICE_ROLE_KEY>`.
  Body `{"dryRun": true}` only reports counts. Handles up to 200 user folders per run.
- **Not scheduled.** Run a dry run, then schedule weekly with pg_cron + Vault.

## Screenshots from before the app had its own bucket

Until migration `20270101190000_own_feedback_bucket.sql` the files were stored in
`feedback-screenshots`, which several Isaly apps share. Nothing in a file says which app it came
from, so this app neither deletes nor purges them: "Radera mina uppgifter" covers the app's own
bucket only. On 2027-01-01 the shared bucket held five files, at most three of them from Studieplan
(uploaded after its first account was created, by people who use it). Removing them is a manual
decision for Isaly; do it if one of those people asks to be deleted.
