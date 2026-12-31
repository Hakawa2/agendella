-- A agenda é única por instalação. Substituir a configuração após validar a versão,
-- com filtros explícitos nas chaves primárias para compatibilidade com safe_update.
CREATE OR REPLACE FUNCTION public.save_schedule(payload jsonb, request_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare c private.calendar; instant timestamptz; x record; span tstzrange; bid uuid; conflict_at timestamptz;
begin
 if not public.is_owner() then raise exception 'FORBIDDEN'; end if;
 instant:=private.begin_write();
 if private.claim_request('save_schedule',request_id,md5(payload::text),request_id) is not null then
   return public.schedule_snapshot();
 end if;
 if not payload ?& array['rules','periods','exceptions','shifts','blocks'] then raise exception 'INVALID_INPUT'; end if;
 c:=jsonb_populate_record(null::private.calendar,payload->'rules');
 if c.step_minutes>1440 or not exists(select from pg_timezone_names where name=c.timezone) then raise exception 'INVALID_INPUT'; end if;
 update private.calendar set timezone=c.timezone,step_minutes=c.step_minutes,booking_notice=c.booking_notice,
  change_notice=c.change_notice,pending_hours=c.pending_hours,scarcity_days=c.scarcity_days where version=c.version;
 if not found then raise exception 'STALE_VERSION'; end if;

 delete from private.shifts where id is not null;
 delete from private.exceptions where day is not null;
 delete from private.publication where first_day is not null;
 insert into private.publication select * from jsonb_to_recordset(payload->'periods') p(first_day date,last_day date);
 insert into private.exceptions select value::date from jsonb_array_elements_text(payload->'exceptions');
 insert into private.shifts(weekday,day,opens,closes)
  select * from jsonb_to_recordset(payload->'shifts') s(weekday int,day date,opens time,closes time);

 delete from private.occupancy where block_id is not null;
 delete from private.blocks where id is not null;
 select lower(o.period) into conflict_at from private.occupancy o
 cross join lateral (select (lower(o.period) at time zone c.timezone)::date as d) z
 where upper(o.period)>instant and not exists(
   select from private.windows(z.d) w where o.period <@ tstzrange((z.d+w.opens) at time zone c.timezone,(z.d+w.closes) at time zone c.timezone)
 ) limit 1;
 if found then raise exception 'BOOKING_CONFLICT %',conflict_at; end if;
 for x in select * from jsonb_to_recordset(payload->'blocks') b(day date,opens time,closes time,reason text) loop
  if x.opens>=x.closes or x.closes=time '24:00' or x.day is null then raise exception 'INVALID_INPUT'; end if;
  span:=tstzrange((x.day+x.opens) at time zone c.timezone,(x.day+x.closes) at time zone c.timezone);
  select lower(period) into conflict_at from private.occupancy where block_id is null and period && span limit 1;
  if found then raise exception 'BOOKING_CONFLICT %',conflict_at; end if;
  insert into private.blocks(reason) values(x.reason) returning id into bid;
  insert into private.occupancy(block_id,period) values(bid,span);
 end loop;
 return public.schedule_snapshot();
end $function$;
