"use client";
// Puntos de ciudadano y estado local de los juegos (quiniela y predicciones).
//
// Sin sesión: todo vive en localStorage de este navegador.
// Con sesión Supabase: los puntos se sincronizan en public.puntos
// (ver supabase/quiniela-ranking-predicciones.sql). Si esa tabla aún no
// existe en el proyecto, las funciones devuelven "preparacion" y la web
// sigue funcionando en local con un aviso claro, sin romperse.
//
// Cada acción que da puntos lleva una clave única (p. ej. "voto-parlamento")
// para no sumar dos veces la misma acción.
import { getProfile } from "./activity";
import { SALDO_INICIAL_PREDICCIONES, type Picks } from "./juegos";
import { getSupabase } from "./supabase";
import { trackEvent } from "./analytics";

export type ApuestaLocal = {
  eleccion: string;
  apuesta: number;
  fecha: string;
  resuelta?: boolean;
  acierto?: boolean;
};

export type EstadoJuego = {
  puntos: number;
  acciones: string[];
  saldo: number;
  quinielas: Record<string, Picks>;
  predicciones: Record<string, ApuestaLocal>;
};

const KEY = "lrf-juego";

const vacio: EstadoJuego = {
  puntos: 0,
  acciones: [],
  saldo: SALDO_INICIAL_PREDICCIONES,
  quinielas: {},
  predicciones: {},
};

export function getEstadoJuego(): EstadoJuego {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return { ...vacio };
    const parsed = JSON.parse(raw) as Partial<EstadoJuego>;
    return {
      puntos: typeof parsed.puntos === "number" ? parsed.puntos : 0,
      acciones: Array.isArray(parsed.acciones) ? parsed.acciones : [],
      saldo: typeof parsed.saldo === "number" ? parsed.saldo : SALDO_INICIAL_PREDICCIONES,
      quinielas: parsed.quinielas ?? {},
      predicciones: parsed.predicciones ?? {},
    };
  } catch {
    return { ...vacio };
  }
}

export function saveEstadoJuego(estado: EstadoJuego) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(estado));
    window.dispatchEvent(new Event("lrf:juego"));
  } catch {
    // Sin almacenamiento disponible, el juego sigue en memoria de la página.
  }
}

/** ¿El error de Supabase es «la tabla aún no existe»? */
export function esTablaInexistente(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  const msg = (error.message ?? "").toLowerCase();
  return (
    code === "42P01" || // undefined_table
    code === "PGRST205" || // tabla no encontrada en el esquema (PostgREST)
    msg.includes("does not exist") ||
    msg.includes("could not find the table")
  );
}

export type ResultadoSync = "local" | "sincronizado" | "preparacion" | "error";

/**
 * Suma puntos por una acción real, una sola vez por clave.
 * Ciudadanos de Oro (suscripción activa en public.suscripciones) suman el
 * DOBLE en todo. Devuelve dónde quedó registrado para avisar con honestidad.
 */
export async function awardPoints(claveAccion: string, puntosBase: number): Promise<ResultadoSync> {
  const supabasePrevio = getSupabase();
  let multiplicador = 1;
  if (supabasePrevio) {
    const { data: sesionPrevia } = await supabasePrevio.auth.getSession();
    const usuario = sesionPrevia.session?.user;
    if (usuario) {
      const { data: sub } = await supabasePrevio
        .from("suscripciones")
        .select("estado, periodo_fin")
        .eq("user_id", usuario.id)
        .maybeSingle();
      if (
        sub?.estado === "activa" &&
        (!sub.periodo_fin || new Date(sub.periodo_fin).getTime() > Date.now())
      ) {
        multiplicador = 2;
      }
    }
  }
  const puntos = puntosBase * multiplicador;
  trackEvent("accion_puntos",{clave:claveAccion.split("-")[0],puntos:puntosBase});
  const estado = getEstadoJuego();
  const yaLocal = estado.acciones.includes(claveAccion);
  if (!yaLocal) {
    saveEstadoJuego({
      ...estado,
      puntos: estado.puntos + puntos,
      acciones: [...estado.acciones, claveAccion],
    });
  }

  const supabase = getSupabase();
  if (!supabase) return "local";
  const { data: sesion } = await supabase.auth.getSession();
  if (!sesion.session?.user) return "local";
  const alias = getProfile().alias || "Ciudadano de la República";
  const { error } = await supabase.rpc("award_points", { p_clave: claveAccion, p_alias: alias });
  if (error) return esTablaInexistente(error) || error.code === "PGRST202" ? "preparacion" : "error";
  return "sincronizado";
}

/** ¿El error es «esa RPC aún no existe» (SQL de servidor sin aplicar)? */
export function esRpcInexistente(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === "PGRST202" || esTablaInexistente(error);
}

/**
 * Saldo de predicciones calculado en servidor (RPC mi_saldo, ver
 * supabase/cerrar-juego-servidor.sql). El cliente ya NO fija su saldo:
 * sync_saldo desapareció. Devuelve null sin sesión o si la RPC aún no
 * existe; en ese caso manda el saldo local, como hasta ahora.
 */
export async function miSaldoServidor(): Promise<number | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data: sesion } = await supabase.auth.getSession();
  if (!sesion.session?.user) return null;
  const { data, error } = await supabase.rpc("mi_saldo");
  if (error || typeof data !== "number") return null;
  return data;
}

/**
 * Recarga Oro semanal registrada en servidor (una por semana ISO,
 * formato "2026-W52"). Devuelve el saldo de servidor o null si la RPC
 * aún no existe o la suscripción no consta activa en servidor; el
 * cliente mantiene entonces su recarga local de siempre.
 */
export async function recargaOroSemanal(semanaIso: string): Promise<number | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data: sesion } = await supabase.auth.getSession();
  if (!sesion.session?.user) return null;
  const { data, error } = await supabase.rpc("recarga_oro_semanal", { p_semana: semanaIso });
  if (error || typeof data !== "number") return null;
  return data;
}
