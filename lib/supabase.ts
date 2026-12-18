"use client";
// Cliente Supabase en el navegador. Solo existe si están configuradas
// NEXT_PUBLIC_SUPABASE_URL y la clave publicable (o anon como alias).
// Sin variables, getSupabase() devuelve null y la web funciona como siempre:
// cuentas y comentarios quedan ocultos con un aviso elegante.
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

export const supabaseConfigured = Boolean(url && key);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!supabaseConfigured) return null;
  if (!client) {
    client = createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
  }
  return client;
}

export type SessionState = { loading: boolean; user: User | null; alias: string };

/** Sesión actual + alias del perfil sincronizado (si existe). */
export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ loading: supabaseConfigured, user: null, alias: "" });

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    let alive = true;

    async function loadAlias(user: User | null) {
      if (!user) return "";
      const { data } = await supabase!
        .from("profiles")
        .select("alias")
        .eq("id", user.id)
        .maybeSingle();
      return (data?.alias as string | null) ?? "";
    }

    supabase.auth.getSession().then(async ({ data }) => {
      const user = data.session?.user ?? null;
      const alias = await loadAlias(user);
      if (alive) setState({ loading: false, user, alias });
    });

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const user = session?.user ?? null;
      const alias = await loadAlias(user);
      if (alive) setState({ loading: false, user, alias });
    });

    const onProfile = () => {
      supabase.auth.getSession().then(async ({ data }) => {
        const user = data.session?.user ?? null;
        const alias = await loadAlias(user);
        if (alive) setState((s) => ({ ...s, user, alias }));
      });
    };
    window.addEventListener("lrf:perfil-sincronizado", onProfile);

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
      window.removeEventListener("lrf:perfil-sincronizado", onProfile);
    };
  }, []);

  return state;
}

/** Mensajes de error de Supabase Auth en español claro. */
export function authErrorEs(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Correo o contraseña incorrectos. Revisa los datos e inténtalo de nuevo.";
  if (m.includes("email not confirmed")) return "Tu correo aún no está confirmado. Abre el mensaje que te enviamos y pulsa el enlace de confirmación.";
  if (m.includes("user already registered") || m.includes("already been registered")) return "Ya existe una cuenta con ese correo. Inicia sesión en vez de registrarte.";
  if (m.includes("password should be at least")) return "La contraseña es demasiado corta: usa al menos 6 caracteres.";
  if (m.includes("unable to validate email") || m.includes("invalid email")) return "Esa dirección de correo no parece válida.";
  if (m.includes("rate limit") || m.includes("too many")) return "Demasiados intentos seguidos. Espera un minuto y vuelve a intentarlo.";
  if (m.includes("network") || m.includes("fetch")) return "No se pudo conectar. Revisa tu conexión e inténtalo de nuevo.";
  return "Algo no ha funcionado. Inténtalo de nuevo en un momento.";
}
