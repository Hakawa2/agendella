-- Call inside the same RPC transaction as the write. Clock sampled after serialization.
create function private.begin_write(expected_version bigint default null)
returns timestamptz language plpgsql set search_path = '' as $$
declare
  current_version bigint;
  instant timestamptz;
  expired record;
begin
  select version into strict current_version from private.calendar where singleton for update;
  instant := clock_timestamp();
  if expected_version is not null and expected_version <> current_version then
    raise exception 'STALE_VERSION';
  end if;

  for expired in
    update private.appointments set status='expired', version=version+1
    where status='pending' and expires_at <= instant returning id, starts_at
  loop
    delete from private.occupancy where appointment_id=expired.id;
    insert into private.events(entity,entity_id,actor,action,previous_state,next_state,previous_start)
      values ('appointment',expired.id,'system','expire','pending','expired',expired.starts_at);
  end loop;

  for expired in
    update private.changes c set status='expired', version=c.version+1
    from private.appointments a where c.appointment_id=a.id and c.status='pending'
      and least(c.expires_at,c.new_start,a.starts_at) <= instant returning c.id,c.new_start
  loop
    delete from private.occupancy where change_id=expired.id;
    insert into private.events(entity,entity_id,actor,action,previous_state,next_state,previous_start)
      values ('change',expired.id,'system','expire','pending','expired',expired.new_start);
  end loop;
  return instant;
end $$;

-- Reserve a preallocated result UUID before writing. A failed write rolls back its key.
create function private.claim_request(p_scope text,p_key uuid,p_hash text,p_result uuid)
returns uuid language plpgsql set search_path = '' as $$
declare prior private.requests%rowtype;
begin
  insert into private.requests(scope,request_id,fingerprint,result_id)
    values (p_scope,p_key,p_hash,p_result) on conflict do nothing;
  if found then return null; end if;
  select * into strict prior from private.requests where scope=p_scope and request_id=p_key;
  if prior.fingerprint is distinct from p_hash then raise exception 'KEY_REUSED'; end if;
  return prior.result_id;
end $$;

create function private.bump_version() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.version := old.version + 1;
  return new;
end $$;
create trigger calendar_version before update on private.calendar for each row execute function private.bump_version();
create trigger brand_version before update on private.brand for each row execute function private.bump_version();
create trigger appointment_version before update on private.appointments for each row execute function private.bump_version();
create trigger change_version before update on private.changes for each row execute function private.bump_version();

create function private.deny_event_edit() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'APPEND_ONLY';
end $$;
create trigger immutable_history before update or delete on private.events
  for each row execute function private.deny_event_edit();
revoke execute on all functions in schema private from public, anon, authenticated;
