-- La República del Fútbol: rotación editorial de artículos.
--
-- Ejecutar UNA vez en Supabase -> SQL Editor (proyecto de la web, región UE).
-- Es idempotente. Hasta ejecutarlo, la web sigue mostrando los 8 artículos
-- estáticos de lib/articles.ts (fallback en lib/articulosDb.ts).
--
-- Regla de Blanca (18 dic 2026): máximo 8 artículos visibles; cada 24 h se
-- cambian todos. Solo si un artículo destaca claramente como el más leído
-- se mantiene 4 h más (y entra una octava pieza programada a esa hora);
-- si hay empate o no destaca, cambian los 8. La decisión la toma el cron
-- de rotación con el contador real de lecturas (Redis), no esta tabla.
--
-- Modelo:
--   public.articulos : piezas editoriales con ventana de vigencia.
--     estado 'publicado'  : visible entre publicado_en y expira_en.
--     estado 'programado' : visible automáticamente al llegar publicado_en
--                           (la octava pieza que sustituye al destacado).
--     estado 'archivado'  : retirado, nunca visible.
--   Lectura pública (anon/authenticated) solo de vigentes. Escritura solo
--   con service role (cron de rotación), que no está sujeto a RLS.
--   vistas_al_publicar: lecturas acumuladas del slug al empezar el ciclo
--   (para el destacado prorrogado, el cron descuenta las del ciclo previo).

create table if not exists public.articulos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  titulo text not null check (char_length(titulo) between 5 and 200),
  descripcion text not null check (char_length(descripcion) between 20 and 400),
  categoria text not null default 'historia',
  tags text[] not null default '{}',
  seccion_href text not null default '/parlamento'
    check (seccion_href like '/%'),
  seccion_label text not null default 'Parlamento',
  intro text not null check (char_length(intro) >= 50),
  secciones jsonb not null
    check (jsonb_typeof(secciones) = 'array' and jsonb_array_length(secciones) >= 1),
  estado text not null default 'programado'
    check (estado in ('programado', 'publicado', 'archivado')),
  publicado_en timestamptz not null default now(),
  expira_en timestamptz not null,
  premium_hasta timestamptz,
  vistas_al_publicar integer not null default 0 check (vistas_al_publicar >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (expira_en > publicado_en)
);

alter table public.articulos enable row level security;

-- Lectura pública solo de artículos vigentes (publicado o programado cuya
-- hora ya llegó, sin expirar). Sin políticas de insert/update/delete: el
-- cliente no puede publicar ni retirar piezas; escribe el cron con
-- service role.
drop policy if exists articulos_select_vigentes on public.articulos;
create policy articulos_select_vigentes
  on public.articulos for select
  to anon, authenticated
  using (
    estado in ('publicado', 'programado')
    and publicado_en <= now()
    and expira_en > now()
  );

revoke insert, update, delete on public.articulos from anon, authenticated;
grant select on public.articulos to anon, authenticated;

create index if not exists articulos_vigencia_idx
  on public.articulos (estado, publicado_en desc, expira_en);

create or replace function public.articulos_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists articulos_updated_at on public.articulos;
create trigger articulos_updated_at
  before update on public.articulos
  for each row execute function public.articulos_touch_updated_at();
