-- La República del Fútbol: suscripción premium «Ciudadano de Oro» (4,99 €/mes).
--
-- Ejecutar UNA vez en Supabase -> SQL Editor (proyecto de la web, región UE),
-- en enero, junto con la activación de Stripe. Es idempotente.
-- Hasta ejecutarlo (y hasta conectar Stripe), nadie es premium: la web lo
-- dice con claridad y ofrece lista de espera, sin simular pagos.
--
-- Modelo:
--   public.suscripciones        : estado de la suscripción de cada usuario.
--                                 SOLO la escribe el servidor (webhook de
--                                 Stripe con service role). El cliente solo
--                                 puede LEER su propia fila.
--   public.lista_espera_premium : interés previo a la activación, con
--                                 consentimiento expreso de la persona.
--   public.ciudadanos_oro       : vista pública mínima (solo user_id de
--                                 quien tiene suscripción activa) para la
--                                 insignia dorada y la liga privada. Nunca
--                                 expone identificadores de Stripe.

create table if not exists public.suscripciones (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'ciudadano-de-oro',
  estado text not null default 'inactiva'
    check (estado in ('inactiva', 'activa', 'cancelada', 'past_due')),
  stripe_customer_id text,
  stripe_subscription_id text,
  periodo_fin timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.suscripciones enable row level security;

-- Lectura solo de la propia fila. Sin políticas de insert/update/delete:
-- el cliente no puede concederse premium; escribe el webhook con
-- service role (que no está sujeto a RLS).
drop policy if exists suscripciones_select_own on public.suscripciones;
create policy suscripciones_select_own
  on public.suscripciones for select
  using (auth.uid() = user_id);

create index if not exists suscripciones_estado_idx
  on public.suscripciones (estado, periodo_fin);

create table if not exists public.lista_espera_premium (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  email text not null check (position('@' in email) > 1),
  consentimiento boolean not null default false check (consentimiento = true),
  created_at timestamptz not null default now(),
  unique (email)
);

alter table public.lista_espera_premium enable row level security;

drop policy if exists lista_espera_insert_own on public.lista_espera_premium;
create policy lista_espera_insert_own
  on public.lista_espera_premium for insert
  with check (auth.uid() is not null and (user_id is null or auth.uid() = user_id));

drop policy if exists lista_espera_select_own on public.lista_espera_premium;
create policy lista_espera_select_own
  on public.lista_espera_premium for select
  using (auth.uid() = user_id);

-- Vista pública mínima: qué usuarios son Ciudadanos de Oro ahora mismo.
-- security_invoker = false (defecto): la vista lee la tabla como propietaria
-- y solo expone user_id, nunca datos de Stripe ni fechas de pago.
create or replace view public.ciudadanos_oro as
  select user_id
  from public.suscripciones
  where estado = 'activa'
    and (periodo_fin is null or periodo_fin > now());

grant select on public.ciudadanos_oro to anon, authenticated;
