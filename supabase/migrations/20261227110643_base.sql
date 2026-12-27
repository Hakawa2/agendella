create schema private;
revoke all on schema private from public, anon, authenticated;
alter default privileges in schema private revoke all on tables from anon, authenticated;
create table private.owner (
  singleton boolean primary key default true check (singleton),
  user_id uuid unique not null references auth.users(id) on delete restrict
);
create table private.calendar (
  singleton boolean primary key default true check (singleton),
  timezone text not null default 'America/Sao_Paulo',
  step_minutes integer not null default 15 check (step_minutes > 0),
  booking_notice integer not null default 720 check (booking_notice >= 0),
  change_notice integer not null default 720 check (change_notice >= 0),
  pending_hours integer default 24 check (pending_hours in (6,12,24,48)),
  scarcity_days integer not null default 3 check (scarcity_days >= 0),
  version bigint not null default 1
);
create table private.brand (
  singleton boolean primary key default true check (singleton),
  name text not null default 'Agendella',
  contact text, city text, presentation text, seo_title text, seo_description text,
  tokens jsonb not null default '{}' check (jsonb_typeof(tokens) = 'object'),
  version bigint not null default 1
);
insert into private.calendar default values;
insert into private.brand default values;
alter table private.owner enable row level security;
alter table private.calendar enable row level security;
alter table private.brand enable row level security;
revoke all on all tables in schema private from public, anon, authenticated;

create function public.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.owner where user_id = auth.uid())
$$;
revoke all on function public.is_owner() from public, anon, authenticated;
grant execute on function public.is_owner() to authenticated;
