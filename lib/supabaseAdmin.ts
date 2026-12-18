// SOLO SERVIDOR. Nunca importar desde componentes cliente.
//
// Verificación premium en servidor y cliente Supabase con service role
// para el webhook de Stripe. Sin variables configuradas, todo devuelve
// null/false y la web sigue funcionando como plan gratuito.
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const supabaseAdminConfigured = Boolean(supabaseUrl && serviceRoleKey);

/** Cliente con service role (salta RLS). Solo para el webhook de Stripe. */
export function getSupabaseAdmin(): SupabaseClient | null {
  if (!supabaseAdminConfigured) return null;
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Usuario dueño del token Bearer de la petición, o null. */
export async function userFromRequest(request: Request): Promise<User | null> {
  const auth = request.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token || !supabaseUrl || !anonKey) return null;
  try {
    const supabase = createClient(supabaseUrl, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await supabase.auth.getUser(token);
    if (error) return null;
    return data.user ?? null;
  } catch {
    return null;
  }
}

/**
 * ¿El usuario de la petición es premium? Se comprueba en servidor contra
 * public.suscripciones. Con service role si existe; si no, con el propio
 * token del usuario (RLS le deja leer su fila). Tabla inexistente = false.
 */
export async function premiumFromRequest(request: Request): Promise<{ user: User | null; premium: boolean }> {
  const user = await userFromRequest(request);
  if (!user) return { user: null, premium: false };
  try {
    const admin = getSupabaseAdmin();
    let fila: { estado?: string; periodo_fin?: string | null } | null = null;
    if (admin) {
      const { data, error } = await admin
        .from("suscripciones")
        .select("estado, periodo_fin")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) return { user, premium: false };
      fila = data;
    } else {
      const token = (request.headers.get("authorization") ?? "").slice(7).trim();
      const supabase = createClient(supabaseUrl, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: { headers: { Authorization: `Bearer ${token}` } },
      });
      const { data, error } = await supabase
        .from("suscripciones")
        .select("estado, periodo_fin")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) return { user, premium: false };
      fila = data;
    }
    if (!fila || fila.estado !== "activa") return { user, premium: false };
    const vigente = !fila.periodo_fin || new Date(fila.periodo_fin).getTime() > Date.now();
    return { user, premium: vigente };
  } catch {
    return { user, premium: false };
  }
}
