create table private.appointments (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null,
  service_name text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  buffer_minutes integer not null check (buffer_minutes >= 0),
  price_cents integer check (price_cents >= 0),
  patient_name text not null, whatsapp text not null,
  starts_at timestamptz not null, ends_at timestamptz not null,
  status text not null check (status in ('pending','confirmed','refused','cancelled','expired','completed','no_show')),
  expires_at timestamptz, version bigint not null default 1,
  created_at timestamptz not null default now(),
  check (ends_at = starts_at + make_interval(mins => duration_minutes)),
  check (status <> 'pending' or (expires_at is not null and expires_at <= starts_at))
);
create index appointments_service on private.appointments(service_id);
create index appointments_pending on private.appointments(expires_at) where status='pending';

create table private.changes (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references private.appointments,
  original_version bigint not null,
  new_start timestamptz not null,
  expires_at timestamptz not null check (expires_at <= new_start),
  status text not null default 'pending' check (status in ('pending','approved','rejected','withdrawn','expired','cancelled')),
  version bigint not null default 1
);
create unique index one_pending_change on private.changes(appointment_id) where status='pending';
create index changes_appointment on private.changes(appointment_id);
create table private.blocks (id uuid primary key default gen_random_uuid(), reason text);
create table private.occupancy (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid unique references private.appointments,
  change_id uuid unique references private.changes,
  block_id uuid unique references private.blocks,
  period tstzrange not null,
  check (num_nonnulls(appointment_id, change_id, block_id) = 1),
  check (not isempty(period) and lower_inc(period) and not upper_inc(period)
    and isfinite(lower(period)) and isfinite(upper(period)) and not upper_inf(period)),
  exclude using gist (period with &&)
);
create table private.requests (
  scope text not null, request_id uuid not null, fingerprint text not null,
  result_id uuid not null, created_at timestamptz not null default now(),
  primary key (scope, request_id)
);
create table private.events (
  id bigint generated always as identity primary key,
  entity text not null, entity_id uuid not null, actor text not null,
  action text not null, previous_state text, next_state text,
  previous_start timestamptz, next_start timestamptz,
  occurred_at timestamptz not null default clock_timestamp()
);
do $$
declare t text;
begin
  foreach t in array array['appointments','changes','blocks','occupancy','requests','events'] loop
    execute format('alter table private.%I enable row level security',t);
    execute format('revoke all on private.%I from public, anon, authenticated',t);
  end loop;
end $$;
