"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import TeamBadge from "./TeamBadge";
import { NIVELES, PUNTOS, nivelDe } from "@/lib/juegos";
import { esTablaInexistente, getEstadoJuego } from "@/lib/puntos";
import { getActivity, getProfile } from "@/lib/activity";
import { getSupabase, supabaseConfigured, useSession } from "@/lib/supabase";
import { premiumUserIds, usePremium } from "@/lib/premium";
import InsigniaOro from "./InsigniaOro";
import PremiumGate from "./PremiumGate";

type Fila = {
  userId: string;
  alias: string;
  puntos: number;
  equipo: string;
  esMia: boolean;
  oro: boolean;
};

const VALORES: { accion: string; puntos: number }[] = [
  { accion: "Emitir un voto en cualquier votación", puntos: PUNTOS.voto },
  { accion: "Publicar un comentario en un artículo", puntos: PUNTOS.comentario },
  { accion: "Guardar tu quiniela de la jornada", puntos: PUNTOS.quinielaGuardada },
  { accion: "Acertar un partido de la quiniela", puntos: PUNTOS.aciertoQuiniela },
  { accion: "Hacer una predicción con puntos", puntos: PUNTOS.prediccion },
  { accion: "Acertar una predicción", puntos: PUNTOS.aciertoPrediccion },
];

export default function Ranking() {
  const { user } = useSession();
  const { premium } = usePremium();
  const [filas, setFilas] = useState<Fila[] | null>(null);
  const [preparacion, setPreparacion] = useState(false);
  const [errorCarga, setErrorCarga] = useState(false);
  const [miPosicion, setMiPosicion] = useState<number | null>(null);
  const [misPuntos, setMisPuntos] = useState<number | null>(null);
  const [estimacionLocal, setEstimacionLocal] = useState(0);

  useEffect(() => {
    // Estimación local honesta: puntos ya registrados en este navegador más
    // los votos anteriores a este sistema que aún no constan como acción.
    const estado = getEstadoJuego();
    const actividad = getActivity();
    const votosSinRegistrar = actividad.votos.filter(
      (id) => !estado.acciones.includes(`voto-${id}`)
    ).length;
    setEstimacionLocal(estado.puntos + votosSinRegistrar * PUNTOS.voto);
  }, []);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    let alive = true;
    (async () => {
      const { data, error } = await supabase
        .from("puntos")
        .select("user_id, alias, puntos")
        .order("puntos", { ascending: false })
        .limit(50);
      if (!alive) return;
      if (error) {
        if (esTablaInexistente(error)) setPreparacion(true);
        else setErrorCarga(true);
        return;
      }
      const base = (data ?? []) as { user_id: string; alias: string | null; puntos: number }[];

      // Equipo favorito desde los perfiles sincronizados, si existe.
      let equipos = new Map<string, string>();
      if (base.length > 0) {
        const { data: perfiles } = await supabase
          .from("profiles")
          .select("id, equipo_favorito")
          .in("id", base.map((f) => f.user_id));
        equipos = new Map(
          ((perfiles ?? []) as { id: string; equipo_favorito: string | null }[])
            .filter((p) => p.equipo_favorito)
            .map((p) => [p.id, p.equipo_favorito as string])
        );
      }
      const oro = await premiumUserIds(base.map((f) => f.user_id));
      if (!alive) return;
      setFilas(base.map((f) => ({
        userId: f.user_id,
        alias: f.alias || "Ciudadano de la República",
        puntos: f.puntos,
        equipo: equipos.get(f.user_id) ?? "",
        esMia: Boolean(user && f.user_id === user.id),
        oro: oro.has(f.user_id),
      })));

      if (user) {
        const mia = base.find((f) => f.user_id === user.id);
        if (mia) {
          setMisPuntos(mia.puntos);
          const { count } = await supabase
            .from("puntos")
            .select("user_id", { count: "exact", head: true })
            .gt("puntos", mia.puntos);
          if (alive && typeof count === "number") setMiPosicion(count + 1);
        }
      }
    })();
    return () => { alive = false; };
  }, [user]);

  const aliasLocal = typeof window !== "undefined" ? getProfile().alias : "";

  return (
    <div className="grid gap-8">
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6" aria-labelledby="como-sumar">
          <h2 id="como-sumar" className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Cómo se suman puntos</h2>
          <ul className="mt-4 grid gap-2">
            {VALORES.map((v) => (
              <li key={v.accion} className="flex items-center justify-between gap-3 border-b border-[#2a2a30]/60 pb-2 last:border-0">
                <span className="text-stone-200">{v.accion}</span>
                <strong className="shrink-0 text-[#f0d98c]">+{v.puntos}</strong>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-stone-400">
            Puntos de juego sin valor monetario: no se pueden comprar, vender ni canjear por dinero ni premios.
            Los <Link href="/premium" className="font-semibold text-[#f0d98c]">Ciudadanos de Oro</Link> suman
            el <strong className="text-[#f0d98c]">doble</strong> en todas las acciones.
          </p>
        </section>

        <section className="card p-6" aria-labelledby="niveles">
          <h2 id="niveles" className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Niveles de la República</h2>
          <ul className="mt-4 grid gap-2">
            {NIVELES.map((n) => (
              <li key={n.nombre} className="flex items-center justify-between gap-3 border-b border-[#2a2a30]/60 pb-2 last:border-0">
                <span className="font-medium text-stone-100">{n.nombre}</span>
                <span className="text-stone-400">desde {n.minimo.toLocaleString("es-ES")} puntos</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 rounded-xl border border-[#2a2a30] px-4 py-3">
            {user ? (
              misPuntos !== null ? (
                <p className="text-stone-200" role="status">
                  Tu posición: <strong className="text-[#f0d98c]">{miPosicion ?? "—"}</strong> ·{" "}
                  {misPuntos.toLocaleString("es-ES")} puntos · nivel <strong>{nivelDe(misPuntos)}</strong>.
                </p>
              ) : (
                <p className="text-stone-300" role="status">
                  Aún no tienes puntos en el ranking. Vota, comenta o guarda tu{" "}
                  <Link href="/quiniela" className="font-semibold text-[#f0d98c]">quiniela</Link> y empieza a sumar.
                </p>
              )
            ) : (
              <p className="text-stone-300" role="status">
                Tu actividad en este navegador suma unos{" "}
                <strong className="text-[#f0d98c]">{estimacionLocal.toLocaleString("es-ES")} puntos</strong>
                {aliasLocal ? ` como ${aliasLocal}` : ""} (nivel {nivelDe(estimacionLocal)}).
                {supabaseConfigured && (
                  <> <Link href="/cuenta" className="font-semibold text-[#f0d98c]">Crea tu cuenta gratuita</Link> para entrar en el ranking oficial.</>
                )}
              </p>
            )}
          </div>
        </section>
      </div>

      <section className="card p-6" aria-labelledby="top-ciudadanos">
        <h2 id="top-ciudadanos" className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Ciudadanos con más puntos</h2>
        {preparacion ? (
          <p className="mt-4 text-stone-300" role="status">
            El ranking compartido está en preparación: tus puntos ya se registran en este navegador y aparecerán aquí cuando se active.
          </p>
        ) : errorCarga ? (
          <p className="mt-4 text-stone-300" role="status">No se ha podido cargar el ranking ahora mismo. Recarga la página en un momento.</p>
        ) : filas === null ? (
          <p className="mt-4 text-stone-400" role="status">Cargando ranking…</p>
        ) : filas.length === 0 ? (
          <p className="mt-4 text-stone-300">
            Todavía nadie tiene puntos en el ranking. Sé la primera persona: vota en el{" "}
            <Link href="/parlamento" className="font-semibold text-[#f0d98c]">Parlamento</Link>, guarda tu{" "}
            <Link href="/quiniela" className="font-semibold text-[#f0d98c]">quiniela</Link> o haz una{" "}
            <Link href="/predicciones" className="font-semibold text-[#f0d98c]">predicción</Link>.
          </p>
        ) : (
          <ol className="mt-5 grid gap-2">
            {filas.map((f, i) => (
              <li
                key={f.userId}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                  f.esMia ? "border-[#d4af37] bg-[#d4af37]/10" : "border-[#2a2a30]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <strong className="gold-text font-[family-name:var(--font-display)] text-xl">{i + 1}</strong>
                  {f.equipo && <TeamBadge name={f.equipo} size={28} />}
                  <span className="min-w-0">
                    <span className={`flex flex-wrap items-center gap-2 truncate font-medium ${f.oro ? "gold-text" : ""}`}>
                      {f.alias}{f.esMia ? " (tú)" : ""}{f.oro && <InsigniaOro />}
                    </span>
                    <span className="block text-sm text-stone-400">
                      {nivelDe(f.puntos)}{f.equipo ? ` · ${f.equipo}` : ""}
                    </span>
                  </span>
                </span>
                <strong className="text-[#f0d98c]">{f.puntos.toLocaleString("es-ES")} pts</strong>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="card border-[#d4af37]/50 p-6" aria-labelledby="liga-oro">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">◆ Liga privada</p>
        <h2 id="liga-oro" className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
          Liga de Ciudadanos de Oro
        </h2>
        {premium ? (
          filas && filas.some((f) => f.oro) ? (
            <ol className="mt-5 grid gap-2">
              {filas.filter((f) => f.oro).map((f, i) => (
                <li key={f.userId} className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${f.esMia ? "border-[#d4af37] bg-[#d4af37]/10" : "border-[#2a2a30]"}`}>
                  <span className="flex min-w-0 items-center gap-3">
                    <strong className="gold-text font-[family-name:var(--font-display)] text-xl">{i + 1}</strong>
                    {f.equipo && <TeamBadge name={f.equipo} size={28} />}
                    <span className="gold-text flex flex-wrap items-center gap-2 truncate font-medium">
                      {f.alias}{f.esMia ? " (tú)" : ""}<InsigniaOro />
                    </span>
                  </span>
                  <strong className="text-[#f0d98c]">{f.puntos.toLocaleString("es-ES")} pts</strong>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-stone-300" role="status">
              Aún no hay Ciudadanos de Oro con puntos en la liga. Suma los primeros y encabeza la tabla dorada.
            </p>
          )
        ) : (
          <div className="mt-4">
            <PremiumGate
              titulo="Compite solo contra los de Oro"
              descripcion="La liga privada enfrenta únicamente a Ciudadanos de Oro, con puntos dobles en cada acción. El ranking general sigue siendo para todo el mundo."
            />
          </div>
        )}
      </section>
    </div>
  );
}
