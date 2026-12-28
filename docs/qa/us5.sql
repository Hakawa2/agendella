begin;
do $$
declare
 a uuid:=gen_random_uuid();
 b uuid:=gen_random_uuid();
 g uuid;
 j jsonb;
begin
 perform set_config('request.jwt.claim.sub',gen_random_uuid()::text,true);
 assert not public.is_owner();
 begin
  perform public.dashboard();
  raise exception 'unexpected access';
 exception when others then if sqlerrm<>'FORBIDDEN' then raise; end if; end;
 perform set_config('request.jwt.claim.sub',(select user_id::text from private.owner),true);
 j:=public.save_brand(jsonb_build_object('version',(select version from private.brand),'name','Clínica QA','tokens',
 '{"paper":"#faf7f0","ink":"#38271e","accent":"#945938","font":"classic"}'::jsonb),gen_random_uuid());
 assert public.public_site()->>'name'='Clínica QA';
 begin
  perform public.gallery_action(jsonb_build_object('action','upload','kind','pair','first_id',a,'second_id',b),gen_random_uuid());
  raise exception 'missing consent';
 exception when others then if sqlerrm<>'CONSENT_REQUIRED' then raise; end if; end;
 -- Simulated storage catalog for isolated PostgreSQL only.
 insert into storage.objects(bucket_id,name,metadata)
 select bucket,id::text,'{"mimetype":"image/webp"}'::jsonb from unnest(array[a,b]) id
 cross join unnest(array['agendella-originals','agendella-web']) bucket;
 j:=public.gallery_action(jsonb_build_object('action','upload','kind','pair','first_id',a,'second_id',b,'alt','QA','authorized',true),gen_random_uuid());
 g:=(j->'items'->0->>'id')::uuid;
 assert public.media_allowed(a) and public.media_allowed(b);
 perform public.gallery_action(jsonb_build_object('action','feature','id',g,'version',1),gen_random_uuid());
 assert public.public_site()->'gallery'->0->>'featured'='true';
 perform public.gallery_action(jsonb_build_object('action','revoke','id',g,'version',2),gen_random_uuid());
 assert not public.media_allowed(a) and not public.media_allowed(b);
 assert jsonb_array_length(public.public_site()->'gallery')=0;
end $$;
rollback;
