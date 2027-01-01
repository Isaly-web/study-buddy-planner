-- What Supabase and the earlier migrations provide, in the smallest form 20261231120000_ai_usage.sql
-- needs. Used only by verify-ai-usage.sh on a throw-away local server.
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth; create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
create schema study_buddy_planner; grant usage on schema study_buddy_planner, auth to anon, authenticated, service_role;
create table study_buddy_planner.vocabulary_attempts(user_id uuid); create table study_buddy_planner.exercise_attempts(user_id uuid);
create table study_buddy_planner.vocabulary_sets(user_id uuid); create table study_buddy_planner.exams(user_id uuid); create table study_buddy_planner.profiles(id uuid);
alter default privileges in schema study_buddy_planner grant all on tables to anon, authenticated;
insert into auth.users values ('00000000-0000-0000-0000-000000000001'),('00000000-0000-0000-0000-000000000002');
