create function private.slots(d date, service uuid)
returns table(starts_at timestamptz)
language sql stable set search_path='' as $$
 select distinct t.start_at
 from private.calendar c cross join private.windows(d) w
 join private.services s on s.active and (service is null or s.id=service)
 cross join lateral (select make_interval(mins=>s.duration_minutes+s.buffer_minutes) as len) l
 cross join lateral generate_series(d+w.opens,d+w.closes-l.len,make_interval(mins=>c.step_minutes)) g(local_start)
 cross join lateral (select g.local_start at time zone c.timezone as start_at) t
 where t.start_at at time zone c.timezone=g.local_start
 and t.start_at >= statement_timestamp()+make_interval(mins=>c.booking_notice)
 and t.start_at+l.len <= (d+w.closes) at time zone c.timezone
 and not exists (
   select from private.occupancy o
   left join private.appointments a on a.id=o.appointment_id
   left join private.changes h on h.id=o.change_id
   left join private.appointments orig on orig.id=h.appointment_id
   where o.period && tstzrange(t.start_at,t.start_at+l.len)
   and (o.block_id is not null or a.status='confirmed'
     or (a.status='pending' and a.expires_at>statement_timestamp())
     or (h.status='pending' and least(h.expires_at,h.new_start,orig.starts_at)>statement_timestamp()))
 ) order by 1
$$;
revoke execute on function private.slots(date,uuid) from public,anon,authenticated;

create function public.availability(service_id uuid, "from" date, "to" date)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if service_id is null or "from" is null or "to" is null or not isfinite("from") or not isfinite("to")
   or "to"-"from" not between 0 and 30 then raise exception 'INVALID_INPUT'; end if;
 return jsonb_build_object('timezone',(select timezone from private.calendar),'generated_at',statement_timestamp(),
  'days',(select jsonb_agg(jsonb_build_object('day',"from"+n,'starts',
    array(select starts_at from private.slots("from"+n,service_id))) order by n)
    from generate_series(0,"to"-"from") n));
end $$;

create function public.month_summary(month date, service_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare first date:=date_trunc('month',month::timestamp)::date; following date:=(first+interval '1 month')::date;
 total int; next_day date; today date;
begin
 if first is null or not isfinite(first) then raise exception 'INVALID_INPUT'; end if;
 select (statement_timestamp() at time zone timezone)::date into today from private.calendar;
 select count(*) into total from generate_series(0,following-first-1) n
 where first+n>=today and exists(select from private.slots(first+n,service_id));
 if total=0 then
  select d into next_day from (
    select greatest(p.first_day,following,today)+n as d from private.publication p
    cross join lateral generate_series(0,p.last_day-greatest(p.first_day,following,today)) n
    order by d
  ) offered where exists(select from private.slots(d,service_id)) limit 1;
 end if;
 return jsonb_build_object('published',exists(select from private.publication where first_day<following and last_day>=first),
 'available_days',total,'next_available_month',date_trunc('month',next_day::timestamp)::date,
 'scarcity_days',(select scarcity_days from private.calendar));
end $$;
grant execute on function public.availability(uuid,date,date),public.month_summary(date,uuid) to anon,authenticated;
