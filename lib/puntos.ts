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
  const user = sesion.session?.user;
  if (!user) return "local";

  const { data: fila, error: errLeer } = await supabase
    .from("puntos")
    .select("puntos, detalle")
    .eq("user_id", user.id)
    .maybeSingle();
  if (errLeer) return esTablaInexistente(errLeer) ? "preparacion" : "error";

  const detalle = (fila?.detalle as { acciones?: string[]; saldo?: number } | null) ?? {};
  const accionesServidor = Array.isArray(detalle.acciones) ? detalle.acciones : [];
  if (accionesServidor.includes(claveAccion)) return "sincronizado";

  const alias = getProfile().alias || "Ciudadano de la República";
  const { error: errGuardar } = await supabase.from("puntos").upsert(
    {
      user_id: user.id,
      alias,
      puntos: (fila?.puntos ?? 0) + puntos,
      detalle: { ...detalle, acciones: [...accionesServidor, claveAccion] },
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );
  if (errGuardar) return esTablaInexistente(errGuardar) ? "preparacion" : "error";
  return "sincronizado";
}

/** Guarda el saldo de predicciones en public.puntos.detalle (si hay sesión y tabla). */
export async function syncSaldo(saldo: number): Promise<ResultadoSync> {
  const supabase = getSupabase();
  if (!supabase) return "local";
  const { data: sesion } = await supabase.auth.getSession();
  const user = sesion.session?.user;
  if (!user) return "local";

  const { data: fila, error: errLeer } = await supabase
    .from("puntos")
    .select("puntos, detalle")
    .eq("user_id", user.id)
    .maybeSingle();
  if (errLeer) return esTablaInexistente(errLeer) ? "preparacion" : "error";

  const detalle = (fila?.detalle as Record<string, unknown> | null) ?? {};
  const alias = getProfile().alias || "Ciudadano de la República";
  const { error } = await supabase.from("puntos").upsert(
    {
      user_id: user.id,
      alias,
      puntos: fila?.puntos ?? getEstadoJuego().puntos,
      detalle: { ...detalle, saldo },
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );
  if (error) return esTablaInexistente(error) ? "preparacion" : "error";
  return "sincronizado";
}
