-- Consentimiento opcional de promociones por email en el registro.
-- Ejecutar en Supabase SQL Editor antes de publicar el cliente.
-- El cliente también guarda la decisión en auth user_metadata, de modo que
-- queda registrada aunque la confirmación por correo esté pendiente.
alter table public.profiles
  add column if not exists promociones_email boolean not null default false,
  add column if not exists promociones_email_fecha timestamptz,
  add column if not exists promociones_email_version text;

comment on column public.profiles.promociones_email is
  'Consentimiento expreso y opcional para actualizaciones, novedades y ofertas por email';
comment on column public.profiles.promociones_email_fecha is
  'Fecha/hora en que la persona marcó o no marcó la casilla al registrarse';
comment on column public.profiles.promociones_email_version is
  'Versión del texto de consentimiento mostrado en el registro';
