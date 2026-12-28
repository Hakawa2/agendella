create index appointments_by_start on private.appointments(starts_at);
alter table private.changes add column created_at timestamptz not null default clock_timestamp();

create function public.dashboard(day date default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare
 zone text;
 instant timestamptz:=statement_timestamp();
 chosen date;
begin
 if not public.is_owner() then raise exception 'FORBIDDEN'; end if;
 select timezone into strict zone from private.calendar;
 chosen:=coalesce(day,(instant at time zone zone)::date);
 if not isfinite(chosen) then raise exception 'INVALID_INPUT'; end if;
 return (
 with rows as (
   select a.id,a.service_name,a.patient_name,a.whatsapp,a.starts_at,a.ends_at,a.version,
     a.price_cents,a.expires_at,
     case when a.status='pending' and a.expires_at<=instant then 'expired' else a.status end status,
     h.id change_id,h.new_start,h.expires_at change_expires,
     coalesce(h.created_at,a.created_at) arrival
   from private.appointments a left join private.changes h on h.appointment_id=a.id
     and h.status='pending' and least(h.expires_at,a.starts_at,h.new_start)>instant
   where (a.starts_at at time zone zone)::date=chosen or h.id is not null
     or (a.status='pending' and a.expires_at>instant)
 )
 select jsonb_build_object('day',chosen,'timezone',zone,'now',instant,
   'pending',coalesce(jsonb_agg(r order by arrival,id) filter(where status='pending' or change_id is not null),'[]'),
   'daily',coalesce(jsonb_agg(r order by starts_at,id) filter(where (starts_at at time zone zone)::date=chosen),'[]'),
   'next',(select jsonb_build_object('patient_name',a.patient_name,'service_name',a.service_name,'starts_at',a.starts_at)
      from private.appointments a where a.status='confirmed' and a.starts_at>instant order by a.starts_at limit 1),
   'services',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',s.name) order by s.position,s.name)
      from private.services s where s.active),'[]'))
 from rows r);
end $$;
revoke all on function public.dashboard(date) from public,anon;
grant execute on function public.dashboard(date) to authenticated;
