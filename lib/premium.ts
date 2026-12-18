"use client";
// Suscripción premium «Ciudadano de Oro» (4,99 €/mes).
//
// Estado real hoy: los pagos NO están activados (se activan en enero con
// dominio propio y la cuenta de Stripe de la propietaria). Nadie es premium
// todavía: esPremium() devuelve false salvo que exista una fila activa en
// public.suscripciones (ver supabase/premium.sql), que solo escribe el
// webhook de Stripe en el servidor. Si la tabla aún no existe, todo degrada
// a «no premium» sin romper la web.
import { useEffect, useState } from "react";
import { esTablaInexistente } from "./puntos";
import { getSupabase, useSession } from "./supabase";

export const PREMIUM = {
  plan: "ciudadano-de-oro",
  nombre: "Ciudadano de Oro",
  precio: "4,99 €",
  periodo: "mes",
  activacion: "enero de 2027",
} as const;

/** Multiplicador de puntos de ciudadano para suscriptores. */
export const MULTIPLICADOR_PREMIUM = 2;

/** Recarga semanal de saldo de predicciones para premium. */
export const RECARGA_SEMANAL_PREMIUM = 500;

export type EstadoPremium = {
  cargando: boolean;
  premium: boolean;
  periodoFin: string | null;
};

const NO_PREMIUM: EstadoPremium = { cargando: false, premium: false, periodoFin: null };

/** ¿Este usuario tiene suscripción activa y vigente? (cliente, RLS propio) */
export async function esPremium(userId: string | null | undefined): Promise<boolean> {
  if (!userId) return false;
  const supabase = getSupabase();
  if (!supabase) return false;
  try {
    const { data, error } = await supabase
      .from("suscripciones")
      .select("estado, periodo_fin")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) return false; // tabla inexistente u otro fallo: no premium
    if (!data || data.estado !== "activa") return false;
    return !data.periodo_fin || new Date(data.periodo_fin).getTime() > Date.now();
  } catch {
    return false;
  }
}

/** Estado premium de la sesión actual. */
export function usePremium(): EstadoPremium {
  const { user, loading } = useSession();
  const [estado, setEstado] = useState<EstadoPremium>({ cargando: true, premium: false, periodoFin: null });

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setEstado(NO_PREMIUM);
      return;
    }
    let alive = true;
    const supabase = getSupabase();
    if (!supabase) {
      setEstado(NO_PREMIUM);
      return;
    }
    supabase
      .from("suscripciones")
      .select("estado, periodo_fin")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!alive) return;
        if (error || !data || data.estado !== "activa") {
          setEstado(NO_PREMIUM);
          return;
        }
        const vigente = !data.periodo_fin || new Date(data.periodo_fin).getTime() > Date.now();
        setEstado({ cargando: false, premium: vigente, periodoFin: data.periodo_fin ?? null });
      });
    return () => {
      alive = false;
    };
  }, [user, loading]);

  return estado;
}

/**
 * Qué usuarios de una lista son Ciudadanos de Oro (para insignia dorada en
 * comentarios y ranking). Lee la vista pública mínima public.ciudadanos_oro,
 * que solo expone user_id. Si la vista no existe aún, conjunto vacío.
 */
export async function premiumUserIds(ids: string[]): Promise<Set<string>> {
  const unicos = [...new Set(ids)].filter(Boolean);
  if (unicos.length === 0) return new Set();
  const supabase = getSupabase();
  if (!supabase) return new Set();
  try {
    const { data, error } = await supabase
      .from("ciudadanos_oro")
      .select("user_id")
      .in("user_id", unicos);
    if (error) {
      if (!esTablaInexistente(error)) {
        // Vista aún no creada u otro fallo: nadie aparece como premium.
      }
      return new Set();
    }
    return new Set(((data ?? []) as { user_id: string }[]).map((f) => f.user_id));
  } catch {
    return new Set();
  }
}
