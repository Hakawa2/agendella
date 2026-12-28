-- Validate against the frozen treatment length. The owner may fit a patient
-- inside the public notice period, but cannot ignore hours, blocks or buffers.
create function private.check_window(t timestamptz, minutes int, instant timestamptz, patient boolean)
returns void language plpgsql set search_path='' as $$
declare c private.calendar; d date; local_start timestamp;
begin
 select * into strict c from private.calendar;
 if t is null or not isfinite(t) then raise exception 'INVALID_INPUT'; end if;
 if t<=instant or (patient and t<instant+make_interval(mins=>c.booking_notice)) then
   raise exception 'DEADLINE_PASSED';
 end if;
 local_start:=t at time zone c.timezone;
 d:=local_start::date;
 if not exists(select from private.windows(d) w where local_start>=d+w.opens
   and mod(extract(epoch from (local_start-(d+w.opens))),60*c.step_minutes)=0
   and local_start at time zone c.timezone=t
   and local_start+make_interval(mins=>minutes)<=d+w.closes
   and t+make_interval(mins=>minutes)<=(d+w.closes) at time zone c.timezone)
 then raise exception 'SLOT_TAKEN'; end if;
end $$;

create function private.end_change(target uuid, final_state text, who text)
returns void language plpgsql set search_path='' as $$
declare h private.changes;
begin
 update private.changes set status=final_state where appointment_id=target and status='pending' returning * into h;
 if found then
   delete from private.occupancy where change_id=h.id;
   insert into private.events(entity,entity_id,actor,action,previous_state,next_state,previous_start)
     values('change',h.id,who,final_state,'pending',final_state,h.new_start);
 end if;
end $$;

create function private.owner_action(payload jsonb, request_id uuid)
returns jsonb language plpgsql set search_path='' as $$
declare
 op text:=payload->>'action';
 target uuid:=coalesce((payload->>'appointment_id')::uuid,gen_random_uuid());
 instant timestamptz;
 a private.appointments;
 s private.services;
 prior uuid;
 t timestamptz;
 dest text;
 stop_at timestamptz;
 digits text;
begin
 if not public.is_owner() then raise exception 'FORBIDDEN'; end if;
 if request_id is null or op is null or op not in ('create','confirm','refuse','cancel','move','complete','no_show')
   or payload - (case op when 'create' then array['action','service_id','name','whatsapp','local_start']
     when 'move' then array['action','appointment_id','version','local_start']
     else array['action','appointment_id','version'] end) <> '{}'::jsonb
 then raise exception 'INVALID_INPUT'; end if;
 instant:=private.begin_write();
 prior:=private.claim_request('owner_action',request_id,encode(sha256(convert_to(payload::text,'utf8')),'hex'),target);
 if prior is not null then return (select to_jsonb(x) from private.appointments x where id=prior); end if;
 if op in ('create','move') then
   if (payload->>'local_start') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}$' then raise exception 'INVALID_INPUT'; end if;
   select (payload->>'local_start')::timestamp at time zone timezone into t from private.calendar;
 end if;
 if op='create' then
   select * into s from private.services where id=(payload->>'service_id')::uuid and active;
   if not found then raise exception 'SLOT_TAKEN'; end if;
   digits:=regexp_replace(payload->>'whatsapp','[^0-9]','','g');
   if length(digits)=11 then digits:='55'||digits; end if;
   if coalesce(digits,'') !~ '^55[1-9][0-9]9[0-9]{8}$' or length(trim(coalesce(payload->>'name',''))) not between 2 and 100
     or payload->>'name' ~ '[[:cntrl:]]' then raise exception 'INVALID_INPUT'; end if;
   perform private.check_window(t,s.duration_minutes+s.buffer_minutes,instant,false);
   stop_at:=t+make_interval(mins=>s.duration_minutes);
   dest:='confirmed';
   insert into private.appointments(id,service_id,service_name,duration_minutes,buffer_minutes,price_cents,
     patient_name,whatsapp,starts_at,ends_at,status)
     values(target,s.id,s.name,s.duration_minutes,s.buffer_minutes,s.price_cents,trim(payload->>'name'),digits,t,stop_at,dest);
   insert into private.occupancy(appointment_id,period) values(target,tstzrange(t,stop_at+make_interval(mins=>s.buffer_minutes)));
 else
   select * into a from private.appointments where id=target;
   if not found or a.version is distinct from (payload->>'version')::bigint then raise exception 'STALE_VERSION'; end if;
   if a.status not in ('confirmed','pending') then raise exception 'STALE_VERSION'; end if;
   if op in ('complete','no_show') then
     if a.status<>'confirmed' or instant<a.starts_at or (op='complete' and instant<a.ends_at) then raise exception 'INVALID_INPUT'; end if;
     dest:=case op when 'complete' then 'completed' else 'no_show' end;
   elsif instant>=a.starts_at then raise exception 'DEADLINE_PASSED';
   elsif op='cancel' then dest:='cancelled';
   elsif op='confirm' and a.status='pending' then dest:='confirmed';
   elsif op='refuse' and a.status='pending' then dest:='refused';
   elsif op='move' then
     if a.starts_at=t or exists(select from private.changes where appointment_id=target and status='pending')
       then raise exception 'STALE_VERSION'; end if;
     perform private.check_window(t,a.duration_minutes+a.buffer_minutes,instant,false);
     dest:=a.status;
     stop_at:=t+make_interval(mins=>a.duration_minutes);
     update private.occupancy set period=tstzrange(t,stop_at+make_interval(mins=>a.buffer_minutes)) where appointment_id=target;
     if not found then raise exception 'STALE_VERSION'; end if;
   else raise exception 'INVALID_INPUT'; end if;
   if dest in ('cancelled','refused','completed','no_show') then
     perform private.end_change(target,'cancelled','owner');
     delete from private.occupancy where appointment_id=target;
   end if;
   update private.appointments set status=dest,starts_at=coalesce(t,a.starts_at),ends_at=coalesce(stop_at,a.ends_at),
     expires_at=case when dest='pending' then least(a.expires_at,t) end where id=target;
 end if;
 insert into private.events(entity,entity_id,actor,action,previous_state,next_state,previous_start,next_start)
 values('appointment',target,'owner',op,a.status,dest,a.starts_at,coalesce(t,a.starts_at));
 return (select to_jsonb(x) from private.appointments x where id=target);
exception when exclusion_violation then raise exception 'SLOT_TAKEN';
end $$;
revoke all on all functions in schema private from public,anon,authenticated;
create function public.appointment_action(payload jsonb,request_id uuid) returns jsonb
language sql security definer set search_path='' as $$ select private.owner_action(payload,request_id) $$;
revoke all on function public.appointment_action(jsonb,uuid) from public,anon;
grant execute on function public.appointment_action(jsonb,uuid) to authenticated;
