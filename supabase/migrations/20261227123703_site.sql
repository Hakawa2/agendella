create function public.public_site() returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
   'name',b.name,'contact',b.contact,'city',b.city,'presentation',b.presentation,
   'title',b.seo_title,'description',b.seo_description,'timezone',c.timezone,
   'pending_hours',c.pending_hours,'gallery','[]'::jsonb,
   'services',coalesce((select jsonb_agg(jsonb_build_object(
     'id',id,'name',name,'description',description,'duration',duration_minutes,
     'price',case when show_price then price_cents end
   ) order by position,name,id) from private.services where active),'[]'::jsonb)
 ) from private.brand b cross join private.calendar c
$$;
revoke all on function public.public_site() from public;
grant execute on function public.public_site() to anon,authenticated;
