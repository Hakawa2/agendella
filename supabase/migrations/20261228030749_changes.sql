create function public.patient_action(fingerprint text,payload jsonb,request_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 op text:=payload->>'action';
 instant timestamptz:=private.begin_write();
 a private.appointments;
 c private.calendar;
 h private.changes;
 t timestamptz;
 signature text:=encode(sha256(convert_to(payload::text,'utf8')),'hex');
 scope_key text:='patient:'||fingerprint;
begin
 if op='cancel' and exists(select from private.requests r where r.scope=scope_key and r.request_id=patient_action.request_id and r.fingerprint=signature)
 then return '{"status":"cancelled"}'::jsonb; end if;
 a:=private.link_target(fingerprint,instant);
 if private.claim_request(scope_key,request_id,signature,a.id) is not null then return public.manage(fingerprint); end if;
 if a.version is distinct from (payload->>'version')::bigint then raise exception 'STALE_VERSION'; end if;
 select * into strict c from private.calendar;
 if op<>'withdraw_change' and instant>a.starts_at-make_interval(mins=>c.change_notice) then raise exception 'DEADLINE_PASSED'; end if;
 if op='cancel' and payload->'confirmed'='true'::jsonb then
   perform private.end_change(a.id,'cancelled','patient');
   delete from private.occupancy where appointment_id=a.id;
   update private.appointments set status='cancelled' where id=a.id;
   insert into private.events(entity,entity_id,actor,action,previous_state,next_state,previous_start)
    values('appointment',a.id,'patient','cancel','confirmed','cancelled',a.starts_at);
   return '{"status":"cancelled"}'::jsonb;
 elsif op='withdraw_change' then
   if not exists(select from private.changes where id=(payload->>'change_id')::uuid and appointment_id=a.id and status='pending')
     then raise exception 'STALE_VERSION'; end if;
   perform private.end_change(a.id,'withdrawn','patient');
 elsif op='request_change' then
   if exists(select from private.changes where appointment_id=a.id and status='pending') then raise exception 'STALE_VERSION'; end if;
   t:=(payload->>'new_start')::timestamptz;
   perform private.check_window(t,a.duration_minutes+a.buffer_minutes,instant,true);
   if not exists(select from private.services where id=a.service_id and active) then raise exception 'SLOT_TAKEN'; end if;
   insert into private.changes(appointment_id,original_version,new_start,expires_at)
    values(a.id,a.version+1,t,least(a.starts_at,t,instant+make_interval(hours=>c.pending_hours))) returning * into h;
   insert into private.occupancy(change_id,period)
    values(h.id,tstzrange(t,t+make_interval(mins=>a.duration_minutes+a.buffer_minutes)));
   insert into private.events(entity,entity_id,actor,action,next_state,previous_start,next_start)
    values('change',h.id,'patient',op,'pending',a.starts_at,t);
 else raise exception 'INVALID_INPUT'; end if;
 update private.appointments set version=version+1 where id=a.id;
 return public.manage(fingerprint);
exception when exclusion_violation then raise exception 'SLOT_TAKEN';
end $$;
revoke all on function public.patient_action(text,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.patient_action(text,jsonb,uuid) to service_role;
