create function public.studio_snapshot() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
 if not public.is_owner() then raise exception 'FORBIDDEN'; end if;
 return jsonb_build_object('brand',(select to_jsonb(b)-'singleton' from private.brand b),
  'items',coalesce((select jsonb_agg(to_jsonb(g)||jsonb_build_object('revoked',c.revoked_at is not null,
  'consent',c.recorded_at) order by g.position,g.id) from private.gallery g left join private.consents c on c.entry_id=g.id),'[]'));
end $$;

create function public.save_brand(payload jsonb,request_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare b private.brand;
begin
 if not public.is_owner() then raise exception 'FORBIDDEN'; end if;
 perform private.begin_write();
 if private.claim_request('brand',request_id,md5(payload::text),request_id) is null then
   b:=jsonb_populate_record(null::private.brand,payload);
   if length(trim(coalesce(b.name,''))) not between 2 and 65 or length(b.presentation)>250 or length(b.city)>80
     or length(b.seo_title)>90 or length(b.seo_description)>200 or (nullif(b.contact,'') is not null and b.contact !~ '^(55)?[1-9][0-9]9[0-9]{8}$')
     or jsonb_typeof(b.tokens) is distinct from 'object' or b.tokens-array['paper','ink','accent','font']<>'{}'
     or coalesce(b.tokens->>'font','') not in ('classic','modern')
     or coalesce(b.tokens->>'paper','') !~* '^#([e-f][0-9a-f]){3}$'
     or coalesce(b.tokens->>'ink','') !~* '^#([0-4][0-9a-f]){3}$'
     or coalesce(b.tokens->>'accent','') !~* '^#[a-f0-9]{6}$' then raise exception 'INVALID_INPUT'; end if;
   update private.brand set name=trim(b.name),presentation=b.presentation,city=b.city,contact=b.contact,
    seo_title=b.seo_title,seo_description=b.seo_description,tokens=b.tokens where version=b.version;
   if not found then raise exception 'STALE_VERSION'; end if;
 end if;
 return public.studio_snapshot();
end $$;

create function public.gallery_action(payload jsonb,request_id uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 op text:=payload->>'action';
 target uuid:=coalesce((payload->>'id')::uuid,gen_random_uuid());
 g private.gallery;
 old_row private.gallery;
 asset uuid;
 removed uuid[]:='{}';
begin
 if not public.is_owner() then raise exception 'FORBIDDEN'; end if;
 perform private.begin_write();
 if private.claim_request('gallery',request_id,md5(payload::text),target) is not null then return public.studio_snapshot(); end if;
 select * into old_row from private.gallery where id=target;
 if old_row.id is not null and old_row.version is distinct from (payload->>'version')::bigint then raise exception 'STALE_VERSION'; end if;
 if op='upload' then
   g:=jsonb_populate_record(null::private.gallery,payload);
   if payload->'authorized' is distinct from 'true'::jsonb then raise exception 'CONSENT_REQUIRED'; end if;
   if old_row.id is not null then
     if g.kind not in ('portrait','logo','service') or old_row.kind<>g.kind or old_row.service_id is distinct from g.service_id then raise exception 'INVALID_INPUT'; end if;
     removed:=array[old_row.first_id];
     delete from private.gallery where id=target;
     target:=gen_random_uuid();
   end if;
   foreach asset in array array_remove(array[g.first_id,g.second_id],null) loop
     if not exists(select from storage.objects where bucket_id='agendella-originals' and name=asset::text)
       or not exists(select from storage.objects where bucket_id='agendella-web' and name=asset::text
          and metadata->>'mimetype' in ('image/webp','image/png','image/jpeg'))
       then raise exception 'INCOMPLETE'; end if;
     insert into private.assets values(asset,now());
   end loop;
   insert into private.gallery(id,kind,service_id,first_id,second_id,alt,position)
    values(target,g.kind,g.service_id,g.first_id,g.second_id,trim(g.alt),coalesce(g.position,0));
   insert into private.consents(entry_id,recorded_by) values(target,auth.uid());
 elsif old_row.id is null then raise exception 'STALE_VERSION';
 elsif op='remove' then
   removed:=array_remove(array[old_row.first_id,old_row.second_id],null);
   delete from private.gallery where id=target;
 elsif op in ('hide','revoke') then
   update private.gallery set visible=false,featured=false where id=target;
   if op='revoke' then update private.consents set revoked_at=now() where entry_id=target; end if;
 elsif op='order' then
   update private.gallery set position=(payload->>'position')::int where id=target;
 elsif op in ('show','feature','unfeature') then
   if not exists(select from private.consents where entry_id=target and revoked_at is null) then raise exception 'CONSENT_REQUIRED'; end if;
   if op='feature' then update private.gallery set featured=false where featured; end if;
   update private.gallery set visible=true,featured=op='feature' where id=target;
 else raise exception 'INVALID_INPUT'; end if;
 delete from private.assets where id=any(removed);
 return public.studio_snapshot()||jsonb_build_object('removed',removed);
end $$;

create view private.published_media with (security_invoker=true) as
 select g.* from private.gallery g join private.consents c on c.entry_id=g.id and c.revoked_at is null
 where g.visible and (g.service_id is null or exists(select from private.services s where s.id=g.service_id and s.active));

create function public.media_allowed(asset uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select from private.published_media where asset in (first_id,second_id))
$$;
revoke all on function public.media_allowed(uuid) from public,anon,authenticated;
grant execute on function public.media_allowed(uuid) to service_role;

create or replace function public.public_site() returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
   'name',b.name,'contact',b.contact,'city',b.city,'presentation',b.presentation,'tokens',b.tokens,
   'title',b.seo_title,'description',b.seo_description,'timezone',c.timezone,'pending_hours',c.pending_hours,
   'logo',(select first_id from private.published_media where kind='logo'),
   'portrait',(select first_id from private.published_media where kind='portrait'),
   'gallery',coalesce((select jsonb_agg(jsonb_build_object('src',first_id,'after',second_id,'alt',alt,'featured',featured)
     order by position,id) from private.published_media where kind in ('portfolio','pair')),'[]'),
   'services',coalesce((select jsonb_agg(jsonb_build_object(
     'id',s.id,'name',s.name,'description',s.description,'duration',s.duration_minutes,
     'image',m.first_id,'price',case when s.show_price then s.price_cents end
   ) order by s.position,s.name,s.id) from private.services s left join private.published_media m on m.service_id=s.id where s.active),'[]')
 ) from private.brand b cross join private.calendar c
$$;
revoke all on function public.studio_snapshot(),public.gallery_action(jsonb,uuid),public.save_brand(jsonb,uuid) from public,anon;
grant execute on function public.studio_snapshot(),public.gallery_action(jsonb,uuid),public.save_brand(jsonb,uuid) to authenticated;
