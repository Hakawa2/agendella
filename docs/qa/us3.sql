begin;
do $$
declare
 d date:=current_date+15;
 t timestamptz:=(d+time '09:00') at time zone 'America/Sao_Paulo';
 s uuid:=gen_random_uuid();
 a uuid; b uuid; k uuid; j jsonb; p jsonb;
 f text:=repeat('b',64);
 i int;
begin
 perform set_config('request.jwt.claim.sub',(select user_id::text from private.owner),true);
 insert into private.services(id,name,duration_minutes) values(s,'QA',60);
 insert into private.publication values(d,d);
 insert into private.exceptions values(d);
 insert into private.shifts(day,opens,closes) values(d,'08:00','18:00');
 a:=(public.book(gen_random_uuid(),s,t,'Teste','5511999999999')->>'receipt')::uuid;
 assert jsonb_array_length(public.dashboard(d)->'pending')>=1;
 perform public.appointment_action(jsonb_build_object('action','confirm','appointment_id',a,'version',1),gen_random_uuid());
 assert not exists(select from private.slots(d,s) where starts_at=t);
 b:=(public.book(gen_random_uuid(),s,t+interval '1h','Teste','5511999999999')->>'receipt')::uuid;
 perform public.appointment_action(jsonb_build_object('action','refuse','appointment_id',b,'version',1),gen_random_uuid());
 assert exists(select from private.slots(d,s) where starts_at=t+interval '1h');
 b:=(public.appointment_action(jsonb_build_object('action','create','name','Encaixe','whatsapp','11999999999','service_id',s,'local_start',d::text||'T10:00'),gen_random_uuid())->>'id')::uuid;
 assert not exists(select from private.slots(d,s) where starts_at=t+interval '1h');
 begin
   perform public.appointment_action(jsonb_build_object('action','move','appointment_id',a,'version',2,'local_start',d::text||'T10:00'),gen_random_uuid());
   raise exception 'conflict expected';
 exception when others then if sqlerrm<>'SLOT_TAKEN' then raise; end if; end;
 assert not exists(select from private.slots(d,s) where starts_at=t);
 perform public.appointment_action(jsonb_build_object('action','cancel','appointment_id',b,'version',1),gen_random_uuid());
 b:=(public.book(gen_random_uuid(),s,t+interval '1h','Teste','5511999999999')->>'receipt')::uuid;
 update private.appointments set expires_at=now()-interval '1min' where id=b;
 assert exists(select from private.slots(d,s) where starts_at=t+interval '1h');
 assert public.issue_link(a,repeat('a',64),gen_random_uuid());
 assert public.issue_link(a,f,gen_random_uuid());
 begin
   perform public.manage(repeat('a',64));
   raise exception 'revocation expected';
 exception when others then if sqlerrm<>'LINK_UNAVAILABLE' then raise; end if; end;
 for i in 1..4 loop
   k:=gen_random_uuid();
   p:=jsonb_build_object('action','request_change','version',public.manage(f)->'version','new_start',t+make_interval(hours=>i));
   j:=public.patient_action(f,p,k);
   assert j=public.patient_action(f,p,k);
   assert j->'change'->>'id' is not null;
   assert not exists(select from private.slots(d,s) where starts_at=t+make_interval(hours=>i));
   if i=1 then
    perform public.patient_action(f,jsonb_build_object('action','withdraw_change','change_id',j->'change'->'id','version',j->'version'),gen_random_uuid());
   elsif i<4 then
    perform public.appointment_action(jsonb_build_object('action',case when i=2 then 'reject_change' else 'approve_change' end,'appointment_id',a,'change_id',j->'change'->'id','version',j->'version'),gen_random_uuid());
   else
    k:=gen_random_uuid();
    p:=jsonb_build_object('action','cancel','version',j->'version','confirmed',true);
    perform public.patient_action(f,p,k);
    assert public.patient_action(f,p,k)->>'status'='cancelled';
   end if;
   if i<3 then assert exists(select from private.slots(d,s) where starts_at=t+make_interval(hours=>i)); end if;
   if i=3 then assert (public.manage(f)->>'starts_at')::timestamptz=t+interval '3h'; end if;
 end loop;
 assert exists(select from private.slots(d,s) where starts_at=t);
 assert exists(select from private.slots(d,s) where starts_at=t+interval '3h');
 assert exists(select from private.slots(d,s) where starts_at=t+interval '4h');
end $$;
select 'ok' as result;
rollback;
