"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import TeamBadge from "./TeamBadge";
import {
  PUNTOS,
  jornadaKeyDe,
  preguntasDe,
  preguntasPremiumDe,
  resolverPrediccion,
  type PartidoJuego,
  type ResultadoJuego,
} from "@/lib/juegos";
import {
  awardPoints,
  esRpcInexistente,
  esTablaInexistente,
  getEstadoJuego,
  recargaOroSemanal,
  saveEstadoJuego,
  type ApuestaLocal,
} from "@/lib/puntos";
import { getProfile } from "@/lib/activity";
import { getSupabase, supabaseConfigured, useSession } from "@/lib/supabase";
import { RECARGA_SEMANAL_PREMIUM, usePremium } from "@/lib/premium";
import PremiumGate from "./PremiumGate";

const fechaFmt = new Intl.DateTimeFormat("es-ES", {
  weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  timeZone: "Europe/Madrid",
});
const CANTIDADES = [10, 25, 50, 100];

export default function Predicciones({
  partidos,
  resultados,
}: {
  partidos: PartidoJuego[];
  resultados: ResultadoJuego[];
}) {
  const { user, alias } = useSession();
  const { premium } = usePremium();
  const preguntasBase = useMemo(() => preguntasDe(partidos), [partidos]);
  const preguntasOro = useMemo(() => preguntasPremiumDe(partidos.slice(0, 5)), [partidos]);
  const preguntas = useMemo(
    () => (premium ? [...preguntasBase, ...preguntasOro] : preguntasBase),
    [premium, preguntasBase, preguntasOro]
  );
  const [saldo, setSaldo] = useState<number | null>(null);
  const [apuestas, setApuestas] = useState<Record<string, ApuestaLocal>>({});
  const [seleccion, setSeleccion] = useState<Record<string, string>>({});
  const [cantidad, setCantidad] = useState<Record<string, number>>({});
  const [mensaje, setMensaje] = useState("");
  const [preparacion, setPreparacion] = useState(false);
  const resolviendo = useRef(false);

  // Carga local + resolución de apuestas con resultados reales ya jugados.
  useEffect(() => {
    const estado = getEstadoJuego();
    setSaldo(estado.saldo);
    setApuestas(estado.predicciones);
  }, []);

  useEffect(() => {
    if (saldo === null || resolviendo.current) return;
    const todas = [...preguntasBase, ...preguntasOro];
    const pendientes = todas.filter(
      (q) => apuestas[q.clave] && !apuestas[q.clave].resuelta
    );
    if (pendientes.length === 0) return;
    resolviendo.current = true;

    const estado = getEstadoJuego();
    let nuevoSaldo = estado.saldo;
    const nuevas = { ...estado.predicciones };
    let cambios = false;
    const resueltas: { clave: string; acierto: boolean; apuesta: number }[] = [];

    for (const q of pendientes) {
      const apuesta = nuevas[q.clave];
      if (!apuesta || apuesta.resuelta) continue;
      const acierto = resolverPrediccion(q, apuesta.eleccion, resultados);
      if (acierto === null) continue;
      // Acierto: recibes el doble de lo apostado (la apuesta ya se descontó
      // al hacerla, así que el neto es +apuesta). En preguntas Oro, el
      // TRIPLE. Fallo: pierdes lo apostado.
      if (acierto) nuevoSaldo += apuesta.apuesta * (q.premium ? 3 : 2);
      nuevas[q.clave] = { ...apuesta, resuelta: true, acierto };
      cambios = true;
      resueltas.push({ clave: q.clave, acierto, apuesta: apuesta.apuesta });
    }

    if (cambios) {
      saveEstadoJuego({ ...estado, saldo: nuevoSaldo, predicciones: nuevas });
      setSaldo(nuevoSaldo);
      setApuestas(nuevas);
      for (const r of resueltas) {
        if (r.acierto) void awardPoints(`acierto-prediccion-${r.clave}`, PUNTOS.aciertoPrediccion);
      }
      // El estado y el saldo de la cuenta ya no se editan desde el cliente
      // (sin update de estado ni sync_saldo): la resolución local sirve
      // para mostrar el resultado; el servidor cerrará los aciertos
      // cuando los resultados vivan en BD.
      setMensaje(
        `Se han resuelto ${resueltas.length} predicción${resueltas.length === 1 ? "" : "es"} con resultados reales. Tu saldo es ahora de ${nuevoSaldo.toLocaleString("es-ES")} puntos.`
      );
    }
    resolviendo.current = false;
  }, [apuestas, preguntasBase, preguntasOro, resultados, saldo]);

  // Recarga semanal Oro: +500 puntos de saldo una vez por semana ISO.
  // Se registra en servidor (recarga_oro_semanal, un solo uso por semana);
  // si la RPC aún no existe, queda la recarga local de siempre.
  useEffect(() => {
    if (!premium || saldo === null) return;
    const semana = jornadaKeyDe(partidos);
    const clave = `lrf-recarga-oro-${semana}`;
    try {
      if (window.localStorage.getItem(clave) === "1") return;
      window.localStorage.setItem(clave, "1");
    } catch {
      return;
    }
    const estado = getEstadoJuego();
    const nuevoSaldo = estado.saldo + RECARGA_SEMANAL_PREMIUM;
    saveEstadoJuego({ ...estado, saldo: nuevoSaldo });
    setSaldo(nuevoSaldo);
    // jornadaKeyDe da "jornada-2026-W52"; la RPC espera "2026-W52".
    const semanaIso = semana.replace(/^jornada-/, "");
    if (/^\d{4}-W\d{2}$/.test(semanaIso)) void recargaOroSemanal(semanaIso);
    setMensaje(
      `Recarga Oro de la semana: +${RECARGA_SEMANAL_PREMIUM} puntos de saldo por ser Ciudadano de Oro.`
    );
  }, [premium, saldo, partidos]);

  // Si hay sesión y la tabla existe, trae las predicciones guardadas en la cuenta.
  useEffect(() => {
    if (!user) return;
    const supabase = getSupabase();
    if (!supabase) return;
    let alive = true;
    supabase
      .from("predicciones")
      .select("pregunta_key, eleccion, puntos_apostados, estado, created_at")
      .eq("user_id", user.id)
      .limit(200)
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) {
          if (esTablaInexistente(error)) setPreparacion(true);
          return;
        }
        const estado = getEstadoJuego();
        const fusion = { ...estado.predicciones };
        for (const fila of (data ?? []) as {
          pregunta_key: string; eleccion: string; puntos_apostados: number;
          estado: string; created_at: string;
        }[]) {
          if (!fusion[fila.pregunta_key]) {
            fusion[fila.pregunta_key] = {
              eleccion: fila.eleccion,
              apuesta: fila.puntos_apostados,
              fecha: fila.created_at,
              resuelta: fila.estado !== "pendiente",
              acierto: fila.estado === "acertada",
            };
          }
        }
        saveEstadoJuego({ ...estado, predicciones: fusion });
        setApuestas(fusion);
      });
    return () => { alive = false; };
  }, [user]);

  async function apostar(clave: string) {
    const eleccion = seleccion[clave];
    const puntos = cantidad[clave] ?? 25;
    if (!eleccion || saldo === null) return;
    if (puntos > saldo) {
      setMensaje("No tienes saldo suficiente para esa apuesta. Elige una cantidad menor.");
      return;
    }
    const estado = getEstadoJuego();
    if (estado.predicciones[clave]) return;
    const nuevoSaldo = estado.saldo - puntos;
    const nuevas = {
      ...estado.predicciones,
      [clave]: { eleccion, apuesta: puntos, fecha: new Date().toISOString() },
    };
    saveEstadoJuego({ ...estado, saldo: nuevoSaldo, predicciones: nuevas });
    setSaldo(nuevoSaldo);
    setApuestas(nuevas);

    const esOro = clave.startsWith("oro-");
    let aviso = `Predicción guardada: ${puntos} puntos en juego. Si aciertas recibes ${puntos * (esOro ? 3 : 2)}; si fallas, los pierdes.`;
    const supabase = getSupabase();
    if (supabase && user) {
      // Apostar pasa por RPC: el servidor comprueba el saldo antes de
      // insertar. Si la RPC aún no existe (SQL sin aplicar), se inserta
      // como hasta ahora para no perder la sincronización en la ventana
      // entre desplegar este cliente y aplicar el SQL.
      const aliasCuenta = alias || getProfile().alias || "Ciudadano de la República";
      const { error } = await supabase.rpc("apostar_prediccion", {
        p_pregunta: clave,
        p_eleccion: eleccion,
        p_puntos: puntos,
        p_alias: aliasCuenta,
      });
      if (error && esRpcInexistente(error)) {
        const { error: errInsert } = await supabase.from("predicciones").insert({
          user_id: user.id,
          alias: aliasCuenta,
          pregunta_key: clave,
          eleccion,
          puntos_apostados: puntos,
          estado: "pendiente",
        });
        if (errInsert && esTablaInexistente(errInsert)) {
          setPreparacion(true);
          aviso += " La sincronización con tu cuenta está en preparación; queda guardada en este navegador.";
        } else if (errInsert) {
          aviso += " No se pudo sincronizar con tu cuenta ahora mismo; queda guardada en este navegador.";
        }
      } else if (error) {
        aviso += " No se pudo sincronizar con tu cuenta ahora mismo; queda guardada en este navegador.";
      }
    }
    const sync = await awardPoints(`prediccion-${clave}`, PUNTOS.prediccion);
    if (sync === "preparacion") setPreparacion(true);
    setMensaje(`${aviso} +${PUNTOS.prediccion} puntos de ciudadano por predecir.`);
  }

  const resultadoPorClave = useMemo(
    () => new Map(resultados.map((r) => [r.clave, r])),
    [resultados]
  );

  return (
    <div className="grid gap-8">
      <div className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Tu saldo</h2>
          <p className="font-[family-name:var(--font-display)] text-3xl font-bold text-[#f0d98c]" role="status">
            {saldo === null ? "…" : `${saldo.toLocaleString("es-ES")} puntos`}
          </p>
        </div>
        <ul className="mt-3 grid gap-2 leading-relaxed text-stone-300">
          <li>Empiezas con 1.000 puntos virtuales. Apuesta 10, 25, 50 o 100 en cada pregunta sobre partidos reales próximos.</li>
          <li>Si aciertas, recibes <strong className="text-white">el doble de lo apostado</strong>; si fallas, pierdes lo apostado. La resolución usa los resultados reales cuando se juegan los partidos.</li>
          <li>Además, predecir suma {PUNTOS.prediccion} puntos de ciudadano y acertar, {PUNTOS.aciertoPrediccion}, en el <Link href="/ranking" className="text-[#f0d98c] underline">Ranking de Ciudadanos</Link>.</li>
          <li>
            {premium
              ? <>Como <strong className="text-[#f0d98c]">Ciudadano de Oro</strong> recibes +{RECARGA_SEMANAL_PREMIUM} puntos de saldo cada semana, preguntas exclusivas con premio triple y puntos de ciudadano dobles.</>
              : <>Los <Link href="/premium" className="font-semibold text-[#f0d98c]">Ciudadanos de Oro</Link> reciben recarga semanal de saldo, preguntas exclusivas con premio triple y puntos dobles.</>}
          </li>
          <li><strong className="text-white">Sin dinero real:</strong> son puntos de juego, no se pueden comprar ni canjear por dinero ni premios. Esto no es una casa de apuestas.</li>
          <li>{user
            ? "Tus predicciones se guardan en tu cuenta."
            : <>Sin cuenta, tu saldo y tus predicciones viven en este navegador. <Link href="/cuenta" className="font-semibold text-[#f0d98c]">Crea tu cuenta gratuita</Link> para guardarlas en tu perfil.</>}</li>
        </ul>
        {preparacion && (
          <p className="mt-4 rounded-xl border border-[#d4af37]/40 bg-[#d4af37]/10 px-4 py-3 text-stone-200" role="status">
            La sincronización con tu cuenta está en preparación: tu saldo y tus predicciones se guardan en este navegador y se resuelven igual con los resultados reales.
          </p>
        )}
        {mensaje && <p className="mt-4 text-[#f0d98c]" role="status">{mensaje}</p>}
      </div>

      <ul className="grid gap-4">
        {preguntas.map((q) => {
          const apuesta = apuestas[q.clave];
          const resultado = resultadoPorClave.get(q.partido.clave);
          return (
            <li key={q.clave} className="card p-5">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs uppercase tracking-widest text-stone-500">
                <span>{q.partido.liga} · {fechaFmt.format(new Date(q.partido.fecha))}</span>
                {resultado && (
                  <span className="font-bold normal-case tracking-normal text-[#f0d98c]">
                    Resultado real: {resultado.golesLocal} – {resultado.golesVisitante}
                  </span>
                )}
              </p>
              <p className="mt-2 flex items-center gap-2">
                <TeamBadge name={q.partido.local} badge={q.partido.escudoLocal} size={28} />
                <TeamBadge name={q.partido.visitante} badge={q.partido.escudoVisitante} size={28} />
                <strong className="text-lg">{q.texto}</strong>
                {q.premium && (
                  <span className="rounded-full border border-[#d4af37] bg-[#d4af37]/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#f0d98c]">
                    ◆ Oro · premio triple
                  </span>
                )}
              </p>

              {apuesta ? (
                <p className="mt-4 rounded-xl border border-[#2a2a30] px-4 py-3 text-stone-200" role="status">
                  Tu predicción:{" "}
                  <strong className="text-[#f0d98c]">
                    {q.opciones.find((o) => o.id === apuesta.eleccion)?.etiqueta ?? apuesta.eleccion}
                  </strong>{" "}
                  · {apuesta.apuesta} puntos en juego ·{" "}
                  {apuesta.resuelta
                    ? apuesta.acierto
                      ? `¡Acertada! Has recibido ${apuesta.apuesta * (q.premium ? 3 : 2)} puntos.`
                      : "Fallada. Has perdido lo apostado."
                    : "Pendiente del resultado real."}
                </p>
              ) : (
                <div className="mt-4 grid gap-3">
                  <div className="flex flex-wrap gap-2" role="group" aria-label={`Opciones: ${q.texto}`}>
                    {q.opciones.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        aria-pressed={seleccion[q.clave] === o.id}
                        onClick={() => setSeleccion((prev) => ({ ...prev, [q.clave]: o.id }))}
                        className={`min-h-11 rounded-xl border px-4 font-medium transition ${
                          seleccion[q.clave] === o.id
                            ? "border-[#d4af37] bg-[#d4af37] text-black"
                            : "border-[#2a2a30] text-stone-200 hover:border-[#d4af37]"
                        }`}
                      >
                        {o.etiqueta}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="text-sm text-stone-300" htmlFor={`cantidad-${q.clave}`}>
                      Puntos a apostar
                    </label>
                    <select
                      id={`cantidad-${q.clave}`}
                      className="min-h-11 rounded-xl border border-[#2a2a30] bg-[#0b0b0d] px-3 text-white"
                      value={cantidad[q.clave] ?? 25}
                      onChange={(e) => setCantidad((prev) => ({ ...prev, [q.clave]: Number(e.target.value) }))}
                    >
                      {CANTIDADES.map((c) => (
                        <option key={c} value={c}>{c} puntos</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!seleccion[q.clave] || saldo === null}
                      onClick={() => apostar(q.clave)}
                      className="btn-gold min-h-11 rounded-full px-6 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Apostar puntos
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {!premium && (
        <section aria-label="Preguntas exclusivas Ciudadano de Oro" className="grid gap-4">
          <PremiumGate
            titulo="Preguntas Oro con premio triple"
            descripcion={`¿Marcarán ambos equipos? ¿Habrá más de 3 goles? Preguntas exclusivas donde acertar paga el triple de lo apostado, más recarga semanal de ${RECARGA_SEMANAL_PREMIUM} puntos de saldo y puntos de ciudadano dobles.`}
          />
          <ul className="grid gap-2" aria-label="Preguntas Oro de esta jornada">
            {preguntasOro.map((q) => (
              <li key={q.clave} className="flex flex-wrap items-center gap-2 rounded-xl border border-[#d4af37]/40 px-4 py-3 text-stone-300">
                <span aria-hidden="true">🔒</span>
                <span>{q.texto}</span>
                <span className="text-sm font-semibold text-[#f0d98c]">Premio triple</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!user && supabaseConfigured && (
        <p className="text-stone-400">
          ¿Quieres que tu saldo te siga en todos tus dispositivos?{" "}
          <Link href="/cuenta" className="font-semibold text-[#f0d98c]">Crea tu cuenta gratuita →</Link>
        </p>
      )}
    </div>
  );
}
