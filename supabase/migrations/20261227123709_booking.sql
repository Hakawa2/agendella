-- Only the Edge Function can invoke this mutation. All readers get a minimal receipt.
create function public.book(request_id uuid, service_id uuid, starts_at timestamptz, patient text, phone text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 instant timestamptz;
 target uuid:=gen_random_uuid();
 prior uuid;
 s private.services;
 c private.calendar;
 local_day date;
 finish timestamptz;
begin
 if request_id is null or service_id is null or starts_at is null or not isfinite(starts_at)
    or patient is null or length(trim(patient)) not between 2 and 100 or patient ~ '[[:cntrl:]]'
    or phone is null or phone !~ '^55[1-9][0-9]9[0-9]{8}$' then raise exception 'INVALID_INPUT'; end if;
 instant:=private.begin_write();
 prior:=private.claim_request('book',request_id,encode(sha256(convert_to(
  jsonb_build_array(service_id,extract(epoch from starts_at),trim(patient),phone)::text,'utf8')),'hex'),target);
 if prior is not null then
   target:=prior;
 else
   select * into strict c from private.calendar;
   select * into s from private.services where id=service_id and active;
   if not found then raise exception 'SLOT_TAKEN'; end if;
   if starts_at<=instant or starts_at<instant+make_interval(mins=>c.booking_notice) then raise exception 'DEADLINE_PASSED'; end if;
   local_day:=(starts_at at time zone c.timezone)::date;
   if not exists(select from private.slots(local_day,service_id) slot where slot.starts_at=book.starts_at)
     then raise exception 'SLOT_TAKEN'; end if;
   finish:=starts_at+make_interval(mins=>s.duration_minutes);
   insert into private.appointments(id,service_id,service_name,duration_minutes,buffer_minutes,price_cents,
     patient_name,whatsapp,starts_at,ends_at,status,expires_at)
   values(target,s.id,s.name,s.duration_minutes,s.buffer_minutes,s.price_cents,trim(patient),phone,starts_at,finish,
     'pending',least(starts_at,instant+make_interval(hours=>c.pending_hours)));
   insert into private.occupancy(appointment_id,period)
     values(target,tstzrange(starts_at,finish+make_interval(mins=>s.buffer_minutes)));
   insert into private.events(entity,entity_id,actor,action,next_state,next_start)
     values('appointment',target,'patient','book','pending',starts_at);
 end if;
 return (select jsonb_build_object('receipt',a.id,'status',a.status,'name',a.service_name,
   'start',a.starts_at,'expires',a.expires_at,'contact',b.contact,'duration',a.duration_minutes)
   from private.appointments a cross join private.brand b where a.id=target);
exception when exclusion_violation then raise exception 'SLOT_TAKEN';
end $$;
revoke all on function public.book(uuid,uuid,timestamptz,text,text) from public,anon,authenticated;
grant execute on function public.book(uuid,uuid,timestamptz,text,text) to service_role;
