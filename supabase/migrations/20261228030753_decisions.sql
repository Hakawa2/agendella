create or replace function public.appointment_action(payload jsonb,request_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 op text:=payload->>'action';
 target uuid;
 a private.appointments;
 h private.changes;
 instant timestamptz;
begin
 if not public.is_owner() then raise exception 'FORBIDDEN'; end if;
 if op not in ('approve_change','reject_change') then return private.owner_action(payload,request_id); end if;
 if payload-array['action','appointment_id','version','change_id']<>'{}'::jsonb then raise exception 'INVALID_INPUT'; end if;
 target:=(payload->>'appointment_id')::uuid;
 instant:=private.begin_write();
 if private.claim_request('owner_action',request_id,encode(sha256(convert_to(payload::text,'utf8')),'hex'),target) is not null
 then return (select to_jsonb(x) from private.appointments x where id=target); end if;
 select * into a from private.appointments where id=target and status='confirmed' and starts_at>instant;
 if not found or a.version is distinct from (payload->>'version')::bigint then raise exception 'STALE_VERSION'; end if;
 select * into h from private.changes where id=(payload->>'change_id')::uuid and appointment_id=target
   and original_version=a.version and status='pending' and expires_at>instant and new_start>instant;
 if not found then raise exception 'STALE_VERSION'; end if;
 if op='approve_change' then
   delete from private.occupancy where appointment_id=target;
   if not found then raise exception 'STALE_VERSION'; end if;
   update private.occupancy set change_id=null,appointment_id=target where change_id=h.id;
   if not found then raise exception 'SLOT_TAKEN'; end if;
   perform private.end_change(target,'approved','owner');
   update private.appointments set starts_at=h.new_start,ends_at=h.new_start+make_interval(mins=>a.duration_minutes) where id=target;
 else
   perform private.end_change(target,'rejected','owner');
   update private.appointments set version=version+1 where id=target;
 end if;
 insert into private.events(entity,entity_id,actor,action,previous_state,next_state,previous_start,next_start)
   values('appointment',target,'owner',op,'confirmed','confirmed',a.starts_at,
     case when op='approve_change' then h.new_start else a.starts_at end);
 return (select to_jsonb(x) from private.appointments x where id=target);
exception when exclusion_violation then raise exception 'SLOT_TAKEN';
end $$;
