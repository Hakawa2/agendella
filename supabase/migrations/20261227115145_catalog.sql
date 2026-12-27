create table private.services (
 id uuid primary key default gen_random_uuid(),
 name text not null check (length(trim(name)) between 1 and 120),
 description text not null default '' check(length(description)<=2000),
 image_id uuid,
 duration_minutes integer not null check(duration_minutes between 1 and 1440),
 buffer_minutes integer not null default 0 check(buffer_minutes between 0 and 1440),
 price_cents integer check(price_cents>=0),
 show_price boolean not null default false,
 active boolean not null default true,
 position integer not null default 0 check(position>=0),
 version bigint not null default 1,
 check(not show_price or price_cents is not null)
);
alter table private.appointments add constraint service_fk foreign key(service_id) references private.services;
create trigger services_version before update on private.services for each row execute function private.bump_version();

create table private.publication (
 first_day date primary key,
 last_day date not null,
 check(isfinite(first_day) and isfinite(last_day) and last_day between first_day and first_day+365),
 exclude using gist (daterange(first_day,last_day,'[]') with &&)
);
create table private.exceptions (day date primary key check(isfinite(day)));
create table private.shifts (
 id uuid primary key default gen_random_uuid(),
 weekday int check(weekday between 0 and 6),
 day date references private.exceptions,
 opens time not null, closes time not null,
 check(num_nonnulls(weekday,day)=1 and opens<closes and extract(second from opens)=0 and extract(second from closes)=0),
 exclude using gist (tsrange(date '2000-01-02'+weekday+opens,date '2000-01-02'+weekday+closes) with &&) where (weekday is not null),
 exclude using gist (tsrange(day+opens,day+closes) with &&) where (day is not null)
);
alter table private.services enable row level security;
alter table private.publication enable row level security;
alter table private.exceptions enable row level security;
alter table private.shifts enable row level security;
revoke all on private.services,private.publication,private.exceptions,private.shifts from public,anon,authenticated;

create function private.windows(d date) returns table(opens time, closes time)
language sql stable set search_path='' as $$
 select s.opens,s.closes from private.shifts s
 where exists(select from private.publication where d between first_day and last_day)
 and (s.day=d or (s.weekday=extract(dow from d) and not exists(select from private.exceptions where day=d)))
$$;
revoke execute on function private.windows(date) from public,anon,authenticated;
