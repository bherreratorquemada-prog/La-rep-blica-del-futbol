-- La República del Fútbol: Quiniela semanal, Ranking de Ciudadanos y Predicciones.
--
-- Ejecutar UNA vez en Supabase -> SQL Editor (proyecto de la web, región UE).
-- Es idempotente: se puede volver a ejecutar sin romper nada.
-- Hasta ejecutarlo, la web funciona en local y muestra «en preparación»
-- en la clasificación/ranking compartidos, sin errores.
--
-- Modelo:
--   public.quinielas    : una quiniela por usuario y jornada (picks 1X2).
--   public.puntos       : puntos de ciudadano + detalle (acciones ya
--                         premiadas y saldo de predicciones).
--   public.predicciones : una predicción por usuario y pregunta.
-- RLS: lectura pública de alias/puntos para clasificaciones; cada persona
-- solo puede insertar/actualizar/borrar sus propias filas.

-- ---------------------------------------------------------------- quinielas
create table if not exists public.quinielas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  alias text,
  jornada_key text not null,
  picks jsonb not null default '{}'::jsonb,
  puntos int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, jornada_key)
);

alter table public.quinielas enable row level security;

drop policy if exists quinielas_select_public on public.quinielas;
create policy quinielas_select_public
  on public.quinielas for select
  using (true);

drop policy if exists quinielas_insert_own on public.quinielas;
create policy quinielas_insert_own
  on public.quinielas for insert
  with check (auth.uid() = user_id);

drop policy if exists quinielas_update_own on public.quinielas;
create policy quinielas_update_own
  on public.quinielas for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists quinielas_delete_own on public.quinielas;
create policy quinielas_delete_own
  on public.quinielas for delete
  using (auth.uid() = user_id);

create index if not exists quinielas_jornada_idx
  on public.quinielas (jornada_key, puntos desc);

-- ------------------------------------------------------------------- puntos
create table if not exists public.puntos (
  user_id uuid primary key references auth.users (id) on delete cascade,
  alias text,
  puntos int not null default 0,
  detalle jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.puntos enable row level security;

drop policy if exists puntos_select_public on public.puntos;
create policy puntos_select_public
  on public.puntos for select
  using (true);

drop policy if exists puntos_insert_own on public.puntos;
create policy puntos_insert_own
  on public.puntos for insert
  with check (auth.uid() = user_id);

drop policy if exists puntos_update_own on public.puntos;
create policy puntos_update_own
  on public.puntos for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists puntos_ranking_idx
  on public.puntos (puntos desc);

-- ------------------------------------------------------------- predicciones
create table if not exists public.predicciones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  alias text,
  pregunta_key text not null,
  eleccion text not null,
  puntos_apostados int not null check (puntos_apostados > 0),
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'acertada', 'fallada')),
  created_at timestamptz not null default now(),
  unique (user_id, pregunta_key)
);

alter table public.predicciones enable row level security;

drop policy if exists predicciones_select_public on public.predicciones;
create policy predicciones_select_public
  on public.predicciones for select
  using (true);

drop policy if exists predicciones_insert_own on public.predicciones;
create policy predicciones_insert_own
  on public.predicciones for insert
  with check (auth.uid() = user_id);

drop policy if exists predicciones_update_own on public.predicciones;
create policy predicciones_update_own
  on public.predicciones for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists predicciones_delete_own on public.predicciones;
create policy predicciones_delete_own
  on public.predicciones for delete
  using (auth.uid() = user_id);

create index if not exists predicciones_usuario_idx
  on public.predicciones (user_id, created_at desc);
