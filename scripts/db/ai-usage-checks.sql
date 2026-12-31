-- Rules of reserve_ai_call(): full, used up, duplicate, failed, expired, new month, global budget,
-- privileges and deletion. Any failed assertion stops the script.
\set ON_ERROR_STOP 1
set role service_role;
do $$ declare u uuid='00000000-0000-0000-0000-000000000001'; r jsonb; id uuid=gen_random_uuid(); begin
 truncate study_buddy_planner.ai_usage, study_buddy_planner.ai_request_log;
 r:=study_buddy_planner.reserve_ai_call(id,u,'f','beta',1,100,100); assert r->>'result'='ok';
 r:=study_buddy_planner.reserve_ai_call(id,u,'f','beta',1,100,100); assert r->>'result'='duplicate';
 r:=study_buddy_planner.reserve_ai_call(gen_random_uuid(),u,'f','beta',1,100,100); assert r->>'result'='used_up';
 r:=study_buddy_planner.reserve_ai_call(gen_random_uuid(),u,'g','beta',1,100,100); assert r->>'result'='ok', 'other feature';
 r:=study_buddy_planner.reserve_ai_call(gen_random_uuid(),'00000000-0000-0000-0000-000000000002','f','beta',1,100,100); assert r->>'result'='ok','other person';
 update study_buddy_planner.ai_usage set status='failed' where request_id=id;
 r:=study_buddy_planner.reserve_ai_call(gen_random_uuid(),u,'f','beta',1,100,100); assert r->>'result'='ok','failed is free';
 update study_buddy_planner.ai_usage set created_at=now()-interval '6 minutes' where user_id=u and feature='f' and status='reserved';
 r:=study_buddy_planner.reserve_ai_call(gen_random_uuid(),u,'f','beta',1,100,100); assert r->>'result'='ok','stale expires';
 update study_buddy_planner.ai_usage set status='succeeded',created_at=date_trunc('month',now(),'UTC') where user_id=u and feature='f' and status='reserved';
 r:=study_buddy_planner.reserve_ai_call(gen_random_uuid(),u,'f','beta',1,100,100); assert r->>'result'='used_up','first instant of month counts';
 update study_buddy_planner.ai_usage set created_at=date_trunc('month',now(),'UTC')-interval '1 second' where user_id=u and feature='f';
 r:=study_buddy_planner.reserve_ai_call(gen_random_uuid(),u,'f','beta',1,100,100); assert r->>'result'='ok','new month';
 r:=study_buddy_planner.reserve_ai_call(gen_random_uuid(),u,'h','beta',9,100,1); assert r->>'result'='minute';
 r:=study_buddy_planner.reserve_ai_call(gen_random_uuid(),u,'h','beta',9,0,100); assert r->>'result'='daily';
 r:=study_buddy_planner.reserve_ai_call(gen_random_uuid(),u,'h','beta',null,100,100); assert r->>'result'='used_up','no limit = refused';
 assert not exists(select 1 from study_buddy_planner.ai_usage where feature='h');
end $$;
reset role;
set role authenticated; set request.jwt.claim.sub='00000000-0000-0000-0000-000000000001';
do $$ begin begin perform 1 from study_buddy_planner.ai_usage; raise 'readable'; exception when insufficient_privilege then null; end;
 begin perform study_buddy_planner.reserve_ai_request('f',1,1); raise 'callable'; exception when insufficient_privilege then null; end; end $$;
select study_buddy_planner.delete_account_app_data();
reset role;
do $$ begin assert (select count(*) from study_buddy_planner.ai_usage where user_id='00000000-0000-0000-0000-000000000001')=0;
 assert (select count(*) from study_buddy_planner.ai_usage)=1; assert (select count(*) from study_buddy_planner.ai_request_log)>0; end $$;
truncate study_buddy_planner.ai_usage, study_buddy_planner.ai_request_log;

