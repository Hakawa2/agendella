alter table private.services
  add column category text check (category in ('facial','corporal')),
  add column package_price_cents integer check (package_price_cents > 0);

CREATE OR REPLACE FUNCTION public.save_service(payload jsonb, request_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s private.services; target uuid; prior uuid;
begin
 if not public.is_owner() then raise exception 'FORBIDDEN'; end if;
 perform private.begin_write();
 s:=jsonb_populate_record(null::private.services,payload);
 target:=coalesce(s.id,gen_random_uuid());
 prior:=private.claim_request('save_service',request_id,md5(payload::text),target);
 if prior is not null then target:=prior;
 elsif s.id is null then
  insert into private.services(id,name,description,duration_minutes,buffer_minutes,price_cents,show_price,active,position,image_id,category,package_price_cents)
  values(target,trim(s.name),s.description,s.duration_minutes,s.buffer_minutes,s.price_cents,s.show_price,s.active,s.position,s.image_id,s.category,s.package_price_cents);
 else
  update private.services set name=trim(s.name),description=s.description,duration_minutes=s.duration_minutes,
   buffer_minutes=s.buffer_minutes,price_cents=s.price_cents,show_price=s.show_price,
   active=s.active,position=s.position,image_id=s.image_id,
   category=case when payload ? 'category' then s.category else category end,
   package_price_cents=case when payload ? 'package_price_cents' then s.package_price_cents else package_price_cents end
   where id=target and version=s.version;
  if not found then raise exception 'STALE_VERSION'; end if;
 end if;
 return (select to_jsonb(v) from private.services v where id=target);
end $function$;

-- Preserve a galeria nas instalações que já receberam a migração publish.
do $migration$
begin
 if to_regclass('private.published_media') is not null then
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
     'image',m.first_id,'category',s.category,
     'package_price',case when s.show_price then s.package_price_cents end,
     'price',case when s.show_price then s.price_cents end
   ) order by s.position,s.name,s.id) from private.services s left join private.published_media m on m.service_id=s.id where s.active),'[]')
 ) from private.brand b cross join private.calendar c
$$;

 else
CREATE OR REPLACE FUNCTION public.public_site()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select jsonb_build_object(
   'name',b.name,'contact',b.contact,'city',b.city,'presentation',b.presentation,
   'title',b.seo_title,'description',b.seo_description,'timezone',c.timezone,
   'pending_hours',c.pending_hours,'gallery','[]'::jsonb,
   'services',coalesce((select jsonb_agg(jsonb_build_object(
     'id',id,'name',name,'description',description,'duration',duration_minutes,
     'category',category,'package_price',case when show_price then package_price_cents end,
     'price',case when show_price then price_cents end
   ) order by position,name,id) from private.services where active),'[]'::jsonb)
 ) from private.brand b cross join private.calendar c
$function$;

 end if;
end $migration$;
