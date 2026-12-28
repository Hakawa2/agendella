insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
select b,b,false,12582912,array['image/jpeg','image/png','image/webp']
from unnest(array['agendella-originals','agendella-web']) b;

create table private.assets(
 id uuid primary key,
 created_at timestamptz not null default now()
);
create table private.gallery(
 id uuid primary key,
 kind text not null check(kind in ('portrait','logo','portfolio','pair','service')),
 service_id uuid references private.services,
 first_id uuid not null unique references private.assets,
 second_id uuid unique references private.assets,
 alt text not null check(length(trim(alt)) between 2 and 160),
 visible boolean not null default true,
 featured boolean not null default false,
 position int not null default 0 check(position>=0),
 version bigint not null default 1,
 check((kind='pair')=(second_id is not null)),
 check((kind='service')=(service_id is not null)),
 check(not featured or (kind='pair' and visible))
);
create unique index one_highlight on private.gallery(featured) where featured;
create unique index one_identity on private.gallery(kind) where kind in ('portrait','logo');
create unique index one_service_image on private.gallery(service_id);
create trigger gallery_version before update on private.gallery for each row execute function private.bump_version();
create table private.consents(
 entry_id uuid primary key references private.gallery on delete cascade,
 recorded_at timestamptz not null default now(),
 recorded_by uuid not null,
 revoked_at timestamptz
);
alter table private.assets enable row level security;
alter table private.gallery enable row level security;
alter table private.consents enable row level security;
revoke all on private.assets,private.gallery,private.consents from public,anon,authenticated;

create policy agendella_read on storage.objects for select to authenticated
 using(bucket_id in ('agendella-originals','agendella-web') and (select public.is_owner()));
create policy agendella_write on storage.objects for insert to authenticated
 with check(bucket_id in ('agendella-originals','agendella-web') and (select public.is_owner())
   and name ~ '^[a-f0-9-]{36}$');
create function public.detached_media(object_name text) returns boolean
language sql stable security definer set search_path='' as $$
 select public.is_owner() and not exists(select from private.assets a where a.id::text=object_name)
$$;
revoke all on function public.detached_media(text) from public,anon;
grant execute on function public.detached_media(text) to authenticated;
create policy agendella_remove on storage.objects for delete to authenticated
 using(bucket_id in ('agendella-originals','agendella-web') and public.detached_media(name));
