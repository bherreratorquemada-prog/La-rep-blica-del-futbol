-- Puntos en servidor: el cliente ya no puede fijar puntos arbitrarios.
-- Ejecutar en Supabase SQL Editor antes de publicar el cliente que usa RPC.
create or replace function public.award_points(p_clave text, p_alias text default null)
returns table(puntos int, ya_registrado boolean)
language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_base int; v_mult int:=1; v_detalle jsonb; v_acciones jsonb;
begin
 if v_user is null then raise exception 'auth required'; end if;
 v_base := case
  when p_clave like 'voto-%' then 5
  when p_clave like 'comentario-%' then 10
  when p_clave like 'acierto-quiniela-%' then 30
  when p_clave like 'quiniela-%' then 15
  when p_clave like 'acierto-prediccion-%' then 50
  when p_clave like 'prediccion-%' then 10
  else null end;
 if v_base is null or length(p_clave)>160 then raise exception 'invalid action'; end if;
 if exists(select 1 from public.suscripciones s where s.user_id=v_user and s.estado='activa' and (s.periodo_fin is null or s.periodo_fin>now())) then v_mult:=2; end if;
 insert into public.puntos(user_id,alias,puntos,detalle) values(v_user,coalesce(nullif(p_alias,''),'Ciudadano de la República'),0,'{"acciones":[]}'::jsonb)
 on conflict(user_id) do nothing;
 select detalle into v_detalle from public.puntos where user_id=v_user for update;
 v_acciones:=coalesce(v_detalle->'acciones','[]'::jsonb);
 if v_acciones ? p_clave then
   return query select p.puntos,true from public.puntos p where p.user_id=v_user; return;
 end if;
 update public.puntos set alias=coalesce(nullif(p_alias,''),alias), puntos=puntos+(v_base*v_mult),
  detalle=jsonb_set(coalesce(detalle,'{}'::jsonb),'{acciones}',v_acciones||to_jsonb(p_clave)), updated_at=now()
 where user_id=v_user;
 return query select p.puntos,false from public.puntos p where p.user_id=v_user;
end $$;
revoke all on function public.award_points(text,text) from public, anon;
grant execute on function public.award_points(text,text) to authenticated;
-- Cerrar escritura directa de puntos; saldo sigue vía detalle hasta migrar predicciones.
drop policy if exists puntos_insert_own on public.puntos;
drop policy if exists puntos_update_own on public.puntos;

create or replace function public.sync_saldo(p_saldo int, p_alias text default null)
returns void language plpgsql security definer set search_path=public as $$
begin
 if auth.uid() is null or p_saldo<0 or p_saldo>1000000 then raise exception 'invalid'; end if;
 insert into public.puntos(user_id,alias,puntos,detalle) values(auth.uid(),coalesce(nullif(p_alias,''),'Ciudadano de la República'),0,jsonb_build_object('acciones','[]'::jsonb,'saldo',p_saldo))
 on conflict(user_id) do update set detalle=jsonb_set(coalesce(public.puntos.detalle,'{}'::jsonb),'{saldo}',to_jsonb(p_saldo)),updated_at=now();
end $$;
revoke all on function public.sync_saldo(int,text) from public, anon;
grant execute on function public.sync_saldo(int,text) to authenticated;
