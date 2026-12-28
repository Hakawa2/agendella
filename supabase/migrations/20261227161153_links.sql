create table private.capabilities (
 appointment_id uuid primary key references private.appointments,
 digest text not null unique check(digest ~ '^[a-f0-9]{64}$'),
 valid_until timestamptz not null
);
alter table private.capabilities enable row level security;
revoke all on private.capabilities from public,anon,authenticated;

create function private.sync_link() returns trigger language plpgsql set search_path='' as $$
begin
 if new.status<>'confirmed' then
   delete from private.capabilities where appointment_id=new.id;
 elsif new.starts_at<>old.starts_at then
   update private.capabilities set valid_until=new.starts_at where appointment_id=new.id;
 end if;
 return new;
end $$;
create trigger sync_link after update on private.appointments for each row execute function private.sync_link();

-- The Edge Function has already verified the owner's JWT. No plaintext token reaches SQL.
create function public.issue_link(target uuid, fingerprint text, request_id uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare instant timestamptz; a private.appointments;
begin
 instant:=private.begin_write();
 if private.claim_request('issue_link',request_id,target::text,target) is not null then return false; end if;
 select * into a from private.appointments where id=target and status='confirmed' and starts_at>instant;
 if not found then raise exception 'LINK_UNAVAILABLE'; end if;
 insert into private.capabilities values(target,fingerprint,a.starts_at)
 on conflict(appointment_id) do update set digest=excluded.digest,valid_until=excluded.valid_until;
 return true;
end $$;

create function private.link_target(fingerprint text, instant timestamptz)
returns private.appointments language plpgsql stable set search_path='' as $$
declare a private.appointments;
begin
 select x.* into a from private.capabilities k join private.appointments x on x.id=k.appointment_id
   where k.digest=fingerprint and k.valid_until>instant and x.status='confirmed' and x.starts_at>instant;
 if not found then raise exception 'LINK_UNAVAILABLE'; end if;
 return a;
end $$;

create function public.manage(fingerprint text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 instant timestamptz:=clock_timestamp();
 a private.appointments;
 h private.changes;
 c private.calendar;
 deadline timestamptz;
begin
 a:=private.link_target(fingerprint,instant);
 select * into strict c from private.calendar;
 deadline:=a.starts_at-make_interval(mins=>c.change_notice);
 select * into h from private.changes where appointment_id=a.id and status='pending' and least(expires_at,new_start)>instant;
 return jsonb_build_object('service_id',a.service_id,'service',a.service_name,'starts_at',a.starts_at,
   'duration',a.duration_minutes,'timezone',c.timezone,'version',a.version,'status',a.status,
   'contact',(select contact from private.brand),'deadline',deadline,
   'can_cancel',instant<=deadline,'can_request',instant<=deadline and h.id is null,'can_withdraw',h.id is not null,
   'change',case when h.id is not null then jsonb_build_object('id',h.id,'new_start',h.new_start,'expires_at',h.expires_at) end);
end $$;
revoke all on function private.sync_link(),private.link_target(text,timestamptz),public.issue_link(uuid,text,uuid),public.manage(text) from public,anon,authenticated;
grant execute on function public.issue_link(uuid,text,uuid),public.manage(text) to service_role;
