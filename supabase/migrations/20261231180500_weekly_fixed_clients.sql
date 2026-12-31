create table private.fixed_clients (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null check (weekday between 0 and 6),
  opens time not null,
  closes time not null check (closes > opens),
  name text not null default 'Cliente importada' check (length(trim(name)) between 1 and 100),
  unique (weekday, opens)
);
alter table private.fixed_clients enable row level security;
revoke all on private.fixed_clients from public, anon, authenticated;

-- Subtract recurring appointments even when the studio overrides a specific date.
create or replace function private.windows(d date)
returns table(opens time, closes time)
language sql stable set search_path = '' as $$
  with busy as (
    select coalesce(range_agg(tsrange(d+f.opens,d+f.closes)), '{}'::tsmultirange) periods
    from private.fixed_clients f where f.weekday=extract(dow from d)
  )
  select lower(free.period)::time, upper(free.period)::time
  from private.shifts s cross join busy
  cross join lateral unnest(tsmultirange(tsrange(d+s.opens,d+s.closes)) - busy.periods) free(period)
  where exists(select from private.publication where d between first_day and last_day)
    and (s.day=d or (s.weekday=extract(dow from d)
      and not exists(select from private.exceptions where day=d)))
$$;

create function public.client_schedule() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_owner() then raise exception 'FORBIDDEN'; end if;
  return jsonb_build_object(
    'fixed', (select coalesce(jsonb_agg(f order by f.weekday, f.opens),'[]') from private.fixed_clients f),
    'timezone', (select timezone from private.calendar),
    'visits', (select coalesce(jsonb_agg(jsonb_build_object('id',a.id,'name',a.patient_name,
      'start',a.starts_at,'service',a.service_name,'status',a.status) order by a.starts_at),'[]')
      from private.appointments a where a.ends_at>statement_timestamp()
      and (a.status='confirmed' or (a.status='pending' and a.expires_at>statement_timestamp())))
  );
end $$;
revoke all on function public.client_schedule() from public, anon;
grant execute on function public.client_schedule() to authenticated;

create function public.rename_fixed_client(target uuid, previous_name text, new_name text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_owner() then raise exception 'FORBIDDEN'; end if;
  if new_name is null or length(trim(new_name)) not between 1 and 100 or new_name ~ '[[:cntrl:]]'
    then raise exception 'INVALID_INPUT'; end if;
  update private.fixed_clients set name=trim(new_name) where id=target and name=previous_name;
  return found;
end $$;
revoke all on function public.rename_fixed_client(uuid,text,text) from public, anon;
grant execute on function public.rename_fixed_client(uuid,text,text) to authenticated;

