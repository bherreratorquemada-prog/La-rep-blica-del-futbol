"use client";
// Duelo de aficiones en directo: los dos equipos más votados de la Guerra
// de Aficiones, con contador que se refresca cada ~15 s desde /api/votos.
// Sin votos todavía no se inventa ningún duelo: se invita a votar.
// El sondeo se pausa con la pestaña oculta y las barras no se animan si la
// persona prefiere movimiento reducido.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { teams, teamById, type Team } from "@/lib/teams";
import TeamBadge from "@/components/TeamBadge";
import { recordVote } from "@/lib/activity";
import { awardPoints } from "@/lib/puntos";
import { PUNTOS } from "@/lib/juegos";
import Compartir from "@/components/Compartir";

type Result = { tally: Record<string, number>; total: number; shared: boolean };

const INTERVALO_MS = 15_000;

function useDuelo() {
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actualizado, setActualizado] = useState<Date | null>(null);

  const cargar = useCallback(async () => {
    try {
      const r = await fetch("/api/votos?poll=aficiones", { cache: "no-store" });
      if (!r.ok) throw new Error();
      const d = await r.json();
      setResult({ tally: d.tally, total: d.total, shared: d.shared });
      setActualizado(new Date());
      setError(null);
    } catch {
      setError("No se pudo cargar el duelo ahora mismo.");
    }
  }, []);

  useEffect(() => {
    void cargar();
    const id = window.setInterval(() => {
      if (!document.hidden) void cargar();
    }, INTERVALO_MS);
    const alVolver = () => {
      if (!document.hidden) void cargar();
    };
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [cargar]);

  return { result, setResult, error, actualizado };
}

function Barra({ votos, total, color }: { votos: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((votos / total) * 100) : 0;
  return (
    <div
      className="h-3 overflow-hidden rounded-full bg-[#26262c]"
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${pct}% de los votos del duelo`}
    >
      <div
        className="h-full rounded-full transition-[width] duration-700 motion-reduce:transition-none"
        style={{ width: `${pct}%`, background: color }}
      />
    </div>
  );
}

export default function DueloAficiones({ mini = false }: { mini?: boolean }) {
  const { result, setResult, error, actualizado } = useDuelo();
  const [voted, setVoted] = useState<string | null>(null);
  const [sending, setSending] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState("");
  const votandoRef = useRef(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("lrf-voto-aficiones");
    if (saved && teamById(saved)) setVoted(saved);
  }, []);

  const ordenados = result
    ? teams
        .map((t) => ({ ...t, votes: result.tally[t.id] ?? 0 }))
        .sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name, "es"))
    : [];
  const conVotos = ordenados.filter((t) => t.votes > 0);
  const duelo = conVotos.length >= 2 ? [conVotos[0], conVotos[1]] : [];
  const totalDuelo = duelo.reduce((s, t) => s + t.votes, 0);
  const diferencia = duelo.length === 2 ? Math.abs(duelo[0].votes - duelo[1].votes) : 0;

  async function votar(equipo: Team) {
    if (voted || votandoRef.current) return;
    votandoRef.current = true;
    setSending(equipo.id);
    setMensaje("");
    try {
      const r = await fetch("/api/votos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ poll: "aficiones", option: equipo.id }),
      });
      if (!r.ok) throw new Error();
      const d = await r.json();
      setResult({ tally: d.tally, total: d.total, shared: d.shared });
      setVoted(equipo.id);
      window.localStorage.setItem("lrf-voto-aficiones", equipo.id);
      recordVote("aficiones");
      void awardPoints("voto-aficiones", PUNTOS.voto);
      setMensaje(`Voto registrado para el ${equipo.name}.`);
    } catch {
      setMensaje("No se pudo registrar tu voto. Inténtalo de nuevo.");
    } finally {
      votandoRef.current = false;
      setSending(null);
    }
  }

  const titulo = mini ? "Duelo de aficiones en directo" : "El duelo en directo";
  return (
    <div className={mini ? "" : "card border-[#d4af37]/30 p-6"} aria-labelledby={mini ? "duelo-mini" : "duelo"}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={mini ? "duelo-mini" : "duelo"} className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
          {titulo}
        </h2>
        <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-stone-500" role="status">
          <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-red-500 motion-safe:animate-pulse" />
          En directo · se actualiza solo
          {actualizado && (
            <span className="normal-case tracking-normal">
              ({actualizado.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", second: "2-digit" })})
            </span>
          )}
        </p>
      </div>

      {error && !result ? (
        <p className="mt-4 text-stone-300" role="status">{error}</p>
      ) : !result ? (
        <p className="mt-4 text-stone-400" role="status">Cargando el duelo…</p>
      ) : duelo.length < 2 ? (
        <div className="mt-4">
          <p className="leading-relaxed text-stone-300">
            {result.total === 0
              ? "Sé de los primeros ciudadanos en votar por tu afición: en cuanto dos hinchadas sumen, aquí verás su duelo en directo."
              : "De momento solo una afición tiene votos. En cuanto otra sume, aquí verás el duelo en directo entre las dos más votadas."}
          </p>
          <Link href="/guerra-de-aficiones" className="btn-gold mt-4 inline-flex min-h-12 items-center rounded-full px-6">
            Votar por mi afición →
          </Link>
          <Compartir
            className="mt-5"
            texto="¿Qué afición manda en el fútbol español? Vota en la Guerra de Aficiones de La República del Fútbol:"
          />
        </div>
      ) : (
        <>
          <p className="mt-2 text-sm text-stone-400">
            Las dos aficiones más votadas de la Guerra de Aficiones, voto a voto.{" "}
            {diferencia === 0
              ? "Empate total: el próximo voto desempata."
              : `Diferencia: ${diferencia.toLocaleString("es-ES")} ${diferencia === 1 ? "voto" : "votos"}.`}
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {duelo.map((t, i) => (
              <div key={t.id} className="rounded-2xl border border-[#2a2a30] bg-[#0b0b0d]/60 p-5 text-center">
                <div className="flex justify-center">
                  <TeamBadge name={t.name} badge={t.badge} size={mini ? 56 : 72} />
                </div>
                <p className="mt-3 font-[family-name:var(--font-display)] text-xl font-semibold uppercase">{t.name}</p>
                <p className="text-xs uppercase tracking-wider text-stone-500">{t.division} División</p>
                <p className="mt-2 text-4xl font-bold text-[#f0d98c]" aria-label={`${t.votes} votos`}>
                  {t.votes.toLocaleString("es-ES")}
                </p>
                <p className="text-sm text-stone-400">{t.votes === 1 ? "voto" : "votos"}</p>
                <div className="mt-3">
                  <Barra votos={t.votes} total={totalDuelo} color={i === 0 ? "linear-gradient(90deg,#b8912a,#f0d98c)" : "linear-gradient(90deg,#8b1e1e,#b91c1c)"} />
                </div>
                {voted === t.id ? (
                  <p className="mt-4 inline-flex min-h-11 items-center font-semibold text-green-400" role="status">
                    Tu afición ✓
                  </p>
                ) : voted ? (
                  <p className="mt-4 inline-flex min-h-11 items-center text-sm text-stone-500">
                    Ya votaste por otra afición
                  </p>
                ) : (
                  <button
                    type="button"
                    disabled={sending !== null}
                    onClick={() => votar(t)}
                    className="btn-gold mt-4 min-h-12 rounded-full px-6 disabled:opacity-60"
                    aria-label={`Votar por la afición del ${t.name}`}
                  >
                    {sending === t.id ? "Votando…" : "Votar"}
                  </button>
                )}
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-stone-500">
            {result.total > 20
              ? `${result.total.toLocaleString("es-ES")} votos en total entre las 42 aficiones. `
              : "Sé de los primeros ciudadanos en votar. "}
            <Link href="/guerra-de-aficiones" className="font-semibold text-[#f0d98c] underline-offset-4 hover:underline">
              Ver la Guerra de Aficiones completa →
            </Link>
          </p>
          <Compartir
            className="mt-4"
            texto={`Duelo de aficiones en directo: ${duelo[0].name} contra ${duelo[1].name}. Defiende a los tuyos en La República del Fútbol:`}
          />
        </>
      )}
      {mensaje && <p className="mt-3 text-sm text-green-400" role="status">{mensaje}</p>}
    </div>
  );
}
