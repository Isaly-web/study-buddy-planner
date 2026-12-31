select
  (
    select count(*) = 2
      and bool_and(
        c.relrowsecurity
        and not has_table_privilege('anon', c.oid, 'select, insert, update, delete')
        and not has_table_privilege('authenticated', c.oid, 'select, insert, update, delete')
      )
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'study_buddy_planner' and c.relname in ('ai_usage', 'ai_request_log')
  )
  and (
    select count(*) = 2
      and bool_and(
        has_function_privilege('service_role', p.oid, 'execute')
        and not has_function_privilege('anon', p.oid, 'execute')
        and not has_function_privilege('authenticated', p.oid, 'execute')
      )
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'study_buddy_planner' and p.proname in ('reserve_ai_call', 'reserve_ai_request')
  )
  and exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'study_buddy_planner' and p.proname = 'delete_account_app_data'
      and p.prosrc like '%ai_usage%'
  );
