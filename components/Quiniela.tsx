"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import TeamBadge from "./TeamBadge";
import {
  PUNTOS,
  PUNTOS_POR_ACIERTO_QUINIELA,
  aciertosQuiniela,
  jornadaKeyDe,
  signoDeResultado,
  type PartidoJuego,
  type Picks,
  type ResultadoJuego,
  type Signo,
} from "@/lib/juegos";
import { awardPoints, esRpcInexistente, esTablaInexistente, getEstadoJuego, saveEstadoJuego } from "@/lib/puntos";
import { getProfile } from "@/lib/activity";
import { getSupabase, supabaseConfigured, useSession } from "@/lib/supabase";
import { usePremium } from "@/lib/premium";
import PremiumGate from "./PremiumGate";
import Compartir from "./Compartir";

const fechaFmt = new Intl.DateTimeFormat("es-ES", {
  weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  timeZone: "Europe/Madrid",
});

type FilaClasificacion = { alias: string; puntos: number; aciertos: number; esMia: boolean };

export default function Quiniela({
  partidos,
  resultados,
}: {
  partidos: PartidoJuego[];
  resultados: ResultadoJuego[];
}) {
  const { user, alias } = useSession();
  const { premium } = usePremium();
  const jornada = useMemo(() => jornadaKeyDe(partidos), [partidos]);
  const [picks, setPicks] = useState<Picks>({});
  const [guardada, setGuardada] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [preparacion, setPreparacion] = useState(false);
  const [clasificacion, setClasificacion] = useState<FilaClasificacion[] | null>(null);
  const [general, setGeneral] = useState<FilaClasificacion[] | null>(null);
  const [cargandoClasificacion, setCargandoClasificacion] = useState(false);
  // Comodín Oro: un cambio de pronóstico tras guardar la quiniela.
  const [comodinUsado, setComodinUsado] = useState(false);
  const [picksGuardados, setPicksGuardados] = useState<Picks>({});
  const [ctaCuenta, setCtaCuenta] = useState(false);
  const sincronizada = useRef<string | null>(null);

  const resultadoPorClave = useMemo(
    () => new Map(resultados.map((r) => [r.clave, r])),
    [resultados]
  );
  const miResumen = useMemo(() => aciertosQuiniela(picks, resultados), [picks, resultados]);
  const completos = partidos.length > 0 && partidos.every((p) => picks[p.clave]);

  const cargarClasificacion = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    setCargandoClasificacion(true);
    const { data, error } = await supabase
      .from("quinielas")
      .select("user_id, alias, jornada_key, picks, puntos")
      .limit(500);
    setCargandoClasificacion(false);
    if (error) {
      if (esTablaInexistente(error)) setPreparacion(true);
      return;
    }
    const filas = (data ?? []) as {
      user_id: string; alias: string | null; jornada_key: string;
      picks: Picks; puntos: number;
    }[];
    const deJornada = filas
      .filter((f) => f.jornada_key === jornada)
      .map((f) => {
        const r = aciertosQuiniela(f.picks ?? {}, resultados);
        return {
          alias: f.alias || "Ciudadano de la República",
          puntos: r.puntos,
          aciertos: r.aciertos,
          esMia: Boolean(user && f.user_id === user.id),
        };
      })
      .sort((a, b) => b.puntos - a.puntos);
    setClasificacion(deJornada);

    const porUsuario = new Map<string, FilaClasificacion>();
    for (const f of filas) {
      const actual = porUsuario.get(f.user_id);
      const puntos = f.jornada_key === jornada
        ? aciertosQuiniela(f.picks ?? {}, resultados).puntos
        : f.puntos ?? 0;
      if (actual) actual.puntos += puntos;
      else porUsuario.set(f.user_id, {
        alias: f.alias || "Ciudadano de la República",
        puntos, aciertos: 0, esMia: Boolean(user && f.user_id === user.id),
      });
    }
    setGeneral([...porUsuario.values()].sort((a, b) => b.puntos - a.puntos));
  }, [jornada, resultados, user]);

  // Carga inicial: primero local; si hay sesión, la guardada en Supabase manda.
  useEffect(() => {
    const local = getEstadoJuego().quinielas[jornada];
    if (local) {
      setPicks(local);
      setPicksGuardados(local);
      setGuardada(true);
    }
    try {
      setComodinUsado(window.localStorage.getItem(`lrf-comodin-${jornada}`) === "1");
    } catch { /* sin almacenamiento */ }
  }, [jornada]);

  useEffect(() => {
    if (!user) return;
    const supabase = getSupabase();
    if (!supabase) return;
    let alive = true;
    // comodin_usado existe tras aplicar cerrar-juego-servidor.sql; antes,
    // la columna no está y se reintenta solo con picks.
    const cargarPropia = async () => {
      const conComodin = await supabase
        .from("quinielas")
        .select("picks, comodin_usado")
        .eq("user_id", user.id)
        .eq("jornada_key", jornada)
        .maybeSingle();
      if (!conComodin.error) return conComodin;
      return supabase
        .from("quinielas")
        .select("picks")
        .eq("user_id", user.id)
        .eq("jornada_key", jornada)
        .maybeSingle();
    };
    cargarPropia()
      .then(({ data, error }) => {
        if (!alive) return;
        if (error && esTablaInexistente(error)) setPreparacion(true);
        if (data?.picks) {
          setPicks(data.picks as Picks);
          setPicksGuardados(data.picks as Picks);
          setGuardada(true);
          if ((data as { comodin_usado?: boolean }).comodin_usado) setComodinUsado(true);
        } else if (!error) {
          // Quiniela guardada sin cuenta: al registrarse entra sola en la clasificación.
          const local = getEstadoJuego().quinielas[jornada];
          const clave = `${user.id}-${jornada}`;
          if (local && Object.keys(local).length > 0 && sincronizada.current !== clave) {
            sincronizada.current = clave;
            // Solo insertar: una quiniela guardada ya no se edita desde el
            // cliente (puntos los pone el servidor a 0). Si ya existía
            // (23505), la de la cuenta manda y no es un error.
            supabase.from("quinielas").insert({
              user_id: user.id,
              alias: alias || getProfile().alias || "Ciudadano de la República",
              jornada_key: jornada,
              picks: local,
              puntos: 0,
            }).then(({ error: errSync }) => {
              if (!alive) return;
              if (errSync && esTablaInexistente(errSync)) setPreparacion(true);
              else if (!errSync || errSync.code === "23505") {
                setMensaje("Tu quiniela ya está en tu cuenta y entra en la clasificación.");
                cargarClasificacion();
              }
            });
          }
        }
      });
    return () => { alive = false; };
    // alias/resultados/cargarClasificacion se leen al sincronizar; no deben relanzar el efecto.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, jornada]);

  useEffect(() => { cargarClasificacion(); }, [cargarClasificacion]);

  // Puntos de ciudadano por aciertos ya resueltos (una vez por partido).
  useEffect(() => {
    if (!guardada) return;
    for (const [clave, signo] of Object.entries(picks)) {
      const r = resultadoPorClave.get(clave);
      if (r && signoDeResultado(r.golesLocal, r.golesVisitante) === signo) {
        void awardPoints(`acierto-quiniela-${jornada}-${clave}`, PUNTOS.aciertoQuiniela);
      }
    }
    // Solo al cargar la quiniela guardada; awardPoints no suma dos veces.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guardada, jornada]);

  const cambiosTrasGuardar = guardada
    ? partidos.filter((p) => picks[p.clave] !== picksGuardados[p.clave]).length
    : 0;
  const puedeGuardar =
    completos &&
    (!guardada || cambiosTrasGuardar === 0 || (premium && !comodinUsado && cambiosTrasGuardar === 1));

  async function guardar() {
    const esComodin = guardada && cambiosTrasGuardar > 0;
    if (esComodin) {
      // Solo el comodín Oro permite cambiar un pronóstico ya guardado.
      if (!premium || comodinUsado || cambiosTrasGuardar !== 1) return;
    }
    const claveCambiada = esComodin
      ? partidos.find((p) => picks[p.clave] !== picksGuardados[p.clave])?.clave
      : undefined;
    const estado = getEstadoJuego();
    saveEstadoJuego({ ...estado, quinielas: { ...estado.quinielas, [jornada]: picks } });
    setGuardada(true);
    setPicksGuardados(picks);

    let aviso = "Quiniela guardada en este navegador.";
    const supabase = getSupabase();
    if (supabase && user) {
      const aliasCuenta = alias || getProfile().alias || "Ciudadano de la República";
      if (esComodin) {
        // Comodín Oro vía RPC: un solo cambio, registrado en servidor.
        // Si la RPC aún no existe (SQL sin aplicar), se guarda como hasta
        // ahora para no perder el cambio en esa ventana.
        const { error } = claveCambiada
          ? await supabase.rpc("usar_comodin", {
              p_jornada: jornada,
              p_clave: claveCambiada,
              p_signo: picks[claveCambiada],
            })
          : { error: null };
        if (error && esRpcInexistente(error)) {
          const { error: errUpsert } = await supabase.from("quinielas").upsert(
            {
              user_id: user.id,
              alias: aliasCuenta,
              jornada_key: jornada,
              picks,
              puntos: miResumen.puntos,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id,jornada_key" }
          );
          if (errUpsert && esTablaInexistente(errUpsert)) {
            setPreparacion(true);
            aviso = "Quiniela guardada en este navegador. La clasificación compartida está en preparación.";
          } else if (errUpsert) {
            aviso = "Quiniela guardada en este navegador; no se pudo sincronizar con tu cuenta ahora mismo.";
          } else {
            aviso = "Comodín Oro usado: pronóstico cambiado en tu cuenta.";
            cargarClasificacion();
          }
        } else if (error) {
          aviso = "No se pudo aplicar el comodín en tu cuenta; el cambio queda en este navegador.";
        } else {
          aviso = "Comodín Oro usado: pronóstico cambiado en tu cuenta.";
          cargarClasificacion();
        }
        try {
          window.localStorage.setItem(`lrf-comodin-${jornada}`, "1");
        } catch { /* sin almacenamiento */ }
        setComodinUsado(true);
      } else {
        // Guardar = insertar una vez; ya no se edita desde el cliente y
        // los puntos de la fila los pone el servidor (trigger a 0).
        const { error } = await supabase.from("quinielas").insert({
          user_id: user.id,
          alias: aliasCuenta,
          jornada_key: jornada,
          picks,
          puntos: 0,
        });
        if (error && esTablaInexistente(error)) {
          setPreparacion(true);
          aviso = "Quiniela guardada en este navegador. La clasificación compartida está en preparación.";
        } else if (error && error.code === "23505") {
          aviso = "Quiniela guardada en tu cuenta. Ya entras en la clasificación.";
          cargarClasificacion();
        } else if (error) {
          aviso = "Quiniela guardada en este navegador; no se pudo sincronizar con tu cuenta ahora mismo.";
        } else {
          aviso = "Quiniela guardada en tu cuenta. Ya entras en la clasificación.";
          cargarClasificacion();
        }
      }
    } else if (esComodin) {
      try {
        window.localStorage.setItem(`lrf-comodin-${jornada}`, "1");
      } catch { /* sin almacenamiento */ }
      setComodinUsado(true);
    }
    const sync = await awardPoints(`quiniela-${jornada}`, PUNTOS.quinielaGuardada);
    if (sync === "preparacion") setPreparacion(true);
    if (!user && supabaseConfigured) {
      setCtaCuenta(true);
      setMensaje("Quiniela guardada en este navegador.");
    } else {
      setCtaCuenta(false);
      setMensaje(`${aviso} +${PUNTOS.quinielaGuardada} puntos de ciudadano por jugar la jornada.`);
    }
  }

  const ligas = [...new Set(partidos.map((p) => p.liga))];

  return (
    <div className="grid gap-8">
      <div className="card p-6">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Cómo se juega</h2>
        <ul className="mt-3 grid gap-2 leading-relaxed text-stone-300">
          <li>Elige <strong className="text-white">1</strong> (gana el local), <strong className="text-white">X</strong> (empate) o <strong className="text-white">2</strong> (gana el visitante) en cada partido real de la jornada.</li>
          <li>Cada acierto vale <strong className="text-[#f0d98c]">{PUNTOS_POR_ACIERTO_QUINIELA} puntos</strong> en la clasificación de la quiniela, calculados con los resultados reales cuando se jueguen.</li>
          <li>Guardar tu quiniela suma <strong className="text-[#f0d98c]">{PUNTOS.quinielaGuardada} puntos de ciudadano</strong> y cada acierto, {PUNTOS.aciertoQuiniela} más en el <Link href="/ranking" className="text-[#f0d98c] underline">Ranking de Ciudadanos</Link>.</li>
          <li>{user
            ? "Tu quiniela se guarda en tu cuenta y entra en la clasificación."
            : <>Sin cuenta se guarda en este navegador. <Link href="/cuenta?volver=/quiniela&motivo=quiniela" className="font-semibold text-[#f0d98c]">Crea tu cuenta gratuita</Link> para entrar en la clasificación.</>}</li>
        </ul>
        <li>
          {premium
            ? <>Como <strong className="text-[#f0d98c]">Ciudadano de Oro</strong> ves la posición, los puntos y la forma real de cada equipo en cada partido, sumas puntos dobles y tienes un <strong className="text-white">comodín</strong> para cambiar un pronóstico tras guardar.</>
            : <>Los <Link href="/premium" className="font-semibold text-[#f0d98c]">Ciudadanos de Oro</Link> ven estadísticas reales de cada partido, suman puntos dobles y tienen un comodín para cambiar un pronóstico.</>}
        </li>
        {preparacion && (
          <p className="mt-4 rounded-xl border border-[#d4af37]/40 bg-[#d4af37]/10 px-4 py-3 text-stone-200" role="status">
            La clasificación compartida está en preparación: tu quiniela se guarda en este navegador y tus aciertos se calculan igual con los resultados reales.
          </p>
        )}
      </div>

      {!premium && (
        <PremiumGate
          titulo="Estadísticas y comodín en tu quiniela"
          descripcion="Posición, puntos y forma real de cada equipo antes de pronosticar, puntos de ciudadano dobles y un comodín para cambiar un pronóstico tras guardar. Solo para Ciudadanos de Oro."
        />
      )}

      {ligas.map((liga) => (
        <section key={liga} aria-label={`Partidos de ${liga}`}>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">{liga}</h2>
          <div className="gold-line mt-3 max-w-md" aria-hidden="true" />
          <ul className="mt-5 grid gap-3">
            {partidos.filter((p) => p.liga === liga).map((p) => {
              const resultado = resultadoPorClave.get(p.clave);
              const signoReal = resultado
                ? signoDeResultado(resultado.golesLocal, resultado.golesVisitante)
                : null;
              return (
                <li key={p.clave} className="card p-4 sm:p-5">
                  <p className="text-xs uppercase tracking-widest text-stone-500">
                    {fechaFmt.format(new Date(p.fecha))}
                    {resultado && (
                      <span className="ml-2 font-bold normal-case tracking-normal text-[#f0d98c]">
                        Resultado real: {resultado.golesLocal} – {resultado.golesVisitante}
                        {picks[p.clave] ? (picks[p.clave] === signoReal ? " · ¡Acierto!" : " · Sin acierto") : ""}
                      </span>
                    )}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                    <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                      <TeamBadge name={p.local} badge={p.escudoLocal} size={32} />
                      <span className="font-medium">{p.local}</span>
                      <span className="text-stone-500">vs</span>
                      <TeamBadge name={p.visitante} badge={p.escudoVisitante} size={32} />
                      <span className="font-medium">{p.visitante}</span>
                    </p>
                    <div className="flex gap-2" role="group" aria-label={`Tu pronóstico para ${p.local} contra ${p.visitante}`}>
                      {(["1", "X", "2"] as Signo[]).map((s) => (
                        <button
                          key={s}
                          type="button"
                          aria-pressed={picks[p.clave] === s}
                          aria-label={s === "1" ? `Gana ${p.local}` : s === "X" ? "Empate" : `Gana ${p.visitante}`}
                          disabled={guardada && (!premium || comodinUsado)}
                          onClick={() => { setPicks((prev) => ({ ...prev, [p.clave]: s })); setMensaje(""); }}
                          className={`min-h-11 min-w-11 rounded-xl border px-4 font-[family-name:var(--font-display)] text-lg font-bold transition disabled:cursor-not-allowed disabled:opacity-70 ${
                            picks[p.clave] === s
                              ? "border-[#d4af37] bg-[#d4af37] text-black"
                              : "border-[#2a2a30] text-stone-200 hover:border-[#d4af37]"
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                  {premium && (p.statsLocal || p.statsVisitante) && (
                    <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-stone-300">
                      <span className="font-bold uppercase tracking-wider text-[#f0d98c]">◆ Oro</span>
                      {p.statsLocal && (
                        <span>{p.local}: {p.statsLocal.posicion}.º · {p.statsLocal.puntos} pts{p.statsLocal.forma ? ` · forma ${p.statsLocal.forma}` : ""}</span>
                      )}
                      {p.statsVisitante && (
                        <span>{p.visitante}: {p.statsVisitante.posicion}.º · {p.statsVisitante.puntos} pts{p.statsVisitante.forma ? ` · forma ${p.statsVisitante.forma}` : ""}</span>
                      )}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <div className="card p-6">
        <p className="leading-relaxed text-stone-300" role="status">
          {guardada
            ? miResumen.resueltos > 0
              ? `Tu quiniela: ${miResumen.aciertos} acierto${miResumen.aciertos === 1 ? "" : "s"} de ${miResumen.resueltos} partidos ya jugados · ${miResumen.puntos} puntos.`
              : "Tu quiniela está guardada. Los aciertos se calcularán con los resultados reales cuando se jueguen los partidos."
            : completos
              ? "Quiniela completa. Guárdala para que cuente."
              : `Te faltan ${partidos.length - Object.keys(picks).length} pronósticos por elegir.`}
          {guardada && premium && !comodinUsado && cambiosTrasGuardar === 0 &&
            " Tienes tu comodín Oro disponible: puedes cambiar un pronóstico y volver a guardar."}
          {guardada && premium && cambiosTrasGuardar > 1 &&
            " El comodín solo permite cambiar un pronóstico: deshaz los demás cambios."}
          {guardada && !premium &&
            " Tu quiniela ya está guardada; cambiar un pronóstico es el comodín de los Ciudadanos de Oro."}
        </p>
        <button
          type="button"
          disabled={!puedeGuardar}
          onClick={guardar}
          className="btn-gold mt-4 min-h-12 rounded-full px-8 text-lg disabled:cursor-not-allowed disabled:opacity-50"
        >
          {guardada
            ? cambiosTrasGuardar === 1 && premium && !comodinUsado
              ? "Usar mi comodín Oro"
              : "Quiniela guardada"
            : "Guardar mi quiniela"}
        </button>
        {mensaje && <p className="mt-3 text-[#f0d98c]" role="status">{mensaje}</p>}
        {ctaCuenta && !user && (
          <p className="mt-3 leading-relaxed text-stone-300">
            <strong className="text-white">Crea tu cuenta gratis para que entre en la clasificación</strong>{" "}
            y no perderla si cambias de móvil.{" "}
            <Link href="/cuenta?volver=/quiniela&motivo=quiniela" className="font-semibold text-[#f0d98c]">Crear mi cuenta →</Link>
          </p>
        )}
        <Compartir
          destacado
          className="mt-5 border-t border-[#2a2a30] pt-4"
          etiqueta="Reta a alguien"
          texto={
            guardada && miResumen.resueltos > 0
              ? `Llevo ${miResumen.aciertos} aciertos en la quiniela de La República del Fútbol. ¿Me superas? Haz la tuya:`
              : "A que no aciertas la quiniela de esta jornada en La República del Fútbol. Haz la tuya:"
          }
        />
        {!user && supabaseConfigured && (
          <p className="mt-3 text-stone-400">
            ¿Quieres aparecer en la clasificación?{" "}
            <Link href="/cuenta?volver=/quiniela&motivo=quiniela" className="font-semibold text-[#f0d98c]">Crea tu cuenta gratuita →</Link>
          </p>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Clasificacion titulo="Clasificación de la jornada" filas={clasificacion} cargando={cargandoClasificacion} preparacion={preparacion} />
        <Clasificacion titulo="Clasificación general" filas={general} cargando={cargandoClasificacion} preparacion={preparacion} />
      </div>
    </div>
  );
}

function Clasificacion({
  titulo, filas, cargando, preparacion,
}: {
  titulo: string;
  filas: FilaClasificacion[] | null;
  cargando: boolean;
  preparacion: boolean;
}) {
  return (
    <section className="card p-6" aria-label={titulo}>
      <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">{titulo}</h2>
      {preparacion ? (
        <p className="mt-4 text-stone-300" role="status">En preparación: la clasificación compartida se activará en breve.</p>
      ) : cargando && filas === null ? (
        <p className="mt-4 text-stone-400" role="status">Cargando clasificación…</p>
      ) : !filas || filas.length === 0 ? (
        <p className="mt-4 text-stone-300">Todavía nadie ha guardado su quiniela con cuenta. Sé la primera persona en la clasificación.</p>
      ) : (
        <ol className="mt-4 grid gap-2">
          {filas.slice(0, 20).map((f, i) => (
            <li
              key={`${f.alias}-${i}`}
              className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                f.esMia ? "border-[#d4af37] bg-[#d4af37]/10" : "border-[#2a2a30]"
              }`}
            >
              <span className="min-w-0 truncate">
                <strong className="gold-text mr-2">{i + 1}</strong>
                {f.alias}{f.esMia ? " (tú)" : ""}
              </span>
              <strong className="text-[#f0d98c]">{f.puntos} pts</strong>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
