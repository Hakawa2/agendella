create function public.schedule_snapshot() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare c private.calendar;
begin
 if not public.is_owner() then raise exception 'FORBIDDEN'; end if;
 select * into strict c from private.calendar;
 return jsonb_build_object(
  'rules', to_jsonb(c)-'singleton',
  'services',coalesce((select jsonb_agg(s order by position,name,id) from private.services s),'[]'),
  'periods',coalesce((select jsonb_agg(p order by first_day) from private.publication p),'[]'),
  'shifts',coalesce((select jsonb_agg(jsonb_build_object('weekday',weekday,'day',day,
    'opens',left(opens::text,5),'closes',left(closes::text,5)) order by weekday,day,opens) from private.shifts),'[]'),
  'exceptions',coalesce((select jsonb_agg(day order by day) from private.exceptions),'[]'),
  'blocks',coalesce((select jsonb_agg(jsonb_build_object('day',(lower(period) at time zone c.timezone)::date,
   'opens',to_char(lower(period) at time zone c.timezone,'HH24:MI'),
   'closes',to_char(upper(period) at time zone c.timezone,'HH24:MI'),'reason',b.reason) order by lower(period))
   from private.occupancy o join private.blocks b on o.block_id=b.id),'[]')
 );
end $$;

create function public.save_service(payload jsonb, request_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare s private.services; target uuid; prior uuid;
begin
 if not public.is_owner() then raise exception 'FORBIDDEN'; end if;
 perform private.begin_write();
 s:=jsonb_populate_record(null::private.services,payload);
 target:=coalesce(s.id,gen_random_uuid());
 prior:=private.claim_request('save_service',request_id,md5(payload::text),target);
 if prior is not null then target:=prior;
 elsif s.id is null then
  insert into private.services(id,name,description,duration_minutes,buffer_minutes,price_cents,show_price,active,position,image_id)
  values(target,trim(s.name),s.description,s.duration_minutes,s.buffer_minutes,s.price_cents,s.show_price,s.active,s.position,s.image_id);
 else
  update private.services set name=trim(s.name),description=s.description,duration_minutes=s.duration_minutes,
   buffer_minutes=s.buffer_minutes,price_cents=s.price_cents,show_price=s.show_price,
   active=s.active,position=s.position,image_id=s.image_id where id=target and version=s.version;
  if not found then raise exception 'STALE_VERSION'; end if;
 end if;
 return (select to_jsonb(v) from private.services v where id=target);
end $$;

create function public.save_schedule(payload jsonb, request_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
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

 delete from private.shifts;
 delete from private.exceptions;
 delete from private.publication;
 insert into private.publication select * from jsonb_to_recordset(payload->'periods') p(first_day date,last_day date);
 insert into private.exceptions select value::date from jsonb_array_elements_text(payload->'exceptions');
 insert into private.shifts(weekday,day,opens,closes)
  select * from jsonb_to_recordset(payload->'shifts') s(weekday int,day date,opens time,closes time);

 delete from private.occupancy where block_id is not null;
 delete from private.blocks;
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
end $$;
revoke execute on function public.schedule_snapshot(),public.save_service(jsonb,uuid),public.save_schedule(jsonb,uuid) from public,anon;
grant execute on function public.schedule_snapshot(),public.save_service(jsonb,uuid),public.save_schedule(jsonb,uuid) to authenticated;
