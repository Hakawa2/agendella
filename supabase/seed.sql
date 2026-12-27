-- Homologação remota em agenda vazia. Rodar como operador; nenhuma fixture persiste.
begin;
select set_config('request.jwt.claim.sub',(select user_id::text from private.owner),true);
set local role authenticated;
do $$
declare
 d date:=current_date+7;
 payload jsonb; short_id uuid; long_id uuid; a jsonb; b jsonb; result jsonb; req uuid:=gen_random_uuid();
begin
 if not public.is_owner() then raise exception 'Titular necessária'; end if;
 a:='{"name":"A","description":"","duration_minutes":30,"buffer_minutes":0,"price_cents":10000,"show_price":true,"active":true,"position":1}';
 b:=a||'{"name":"B","duration_minutes":90,"position":2}';
 a:=public.save_service(a,req);
 short_id:=(a->>'id')::uuid;
 long_id:=(public.save_service(b,gen_random_uuid())->>'id')::uuid;
 payload:=public.schedule_snapshot()||jsonb_build_object(
   'periods',jsonb_build_array(jsonb_build_object('first_day',d,'last_day',d+1)),
   'shifts',jsonb_build_array(jsonb_build_object('weekday',extract(dow from d),'opens','09:00','closes','12:00')),
   'blocks','[]'::jsonb,'exceptions','[]'::jsonb);
 payload:=public.save_schedule(payload,gen_random_uuid());
 if jsonb_array_length(public.availability(short_id,d,d)#>'{days,0,starts}')<>11
 or jsonb_array_length(public.availability(long_id,d,d)#>'{days,0,starts}')<>7
 or (public.month_summary(d)->>'available_days')::int<>1 then raise exception 'Oferta inicial'; end if;
 payload:=public.save_schedule(payload||jsonb_build_object('blocks',jsonb_build_array(
   jsonb_build_object('day',d,'opens','10:00','closes','11:00','reason','Pausa'))),gen_random_uuid());
 if jsonb_array_length(public.availability(long_id,d,d)#>'{days,0,starts}')<>0
 or jsonb_array_length(public.availability(short_id,d,d)#>'{days,0,starts}')<>6 then raise exception 'Bloqueio'; end if;
 payload:=public.save_schedule(payload||'{"blocks":[]}',gen_random_uuid());
 result:=public.save_service(a||'{"buffer_minutes":15}',gen_random_uuid());
 if jsonb_array_length(public.availability(short_id,d,d)#>'{days,0,starts}')<>10 then raise exception 'Intervalo'; end if;
 payload:=public.save_schedule(payload||jsonb_build_object('exceptions',jsonb_build_array(d)),gen_random_uuid());
 if jsonb_array_length(public.availability(short_id,d,d)#>'{days,0,starts}')<>0 then raise exception 'Exceção'; end if;
end $$;
select 'OK' as us1;
rollback;
