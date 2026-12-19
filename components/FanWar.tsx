"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { teams, teamById } from "@/lib/teams";
import TeamBadge from "@/components/TeamBadge";
import { recordVote } from "@/lib/activity";
import { awardPoints } from "@/lib/puntos";
import { PUNTOS } from "@/lib/juegos";
import Compartir from "./Compartir";

type Result = { tally: Record<string, number>; total: number; shared: boolean };

function useFanTally() {
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    fetch("/api/votos?poll=aficiones")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d) => setResult({ tally: d.tally, total: d.total, shared: d.shared }))
      .catch(() => setError("No se pudo cargar el ranking ahora mismo."));
  }, []);
  return { result, setResult, error, setError };
}

function Ranking({ result, limit }: { result: Result; limit?: number }) {
  const rows = teams
    .map((t) => ({ ...t, votes: result.tally[t.id] ?? 0 }))
    .sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name, "es"));
  const shown = limit ? rows.slice(0, limit) : rows;
  return (
    <ol className="grid gap-3">
      {shown.map((t, i) => (
        <li key={t.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#2a2a30] px-4 py-3">
          <span className="flex items-center gap-3">
            <strong className="gold-text w-7 text-lg">{i + 1}</strong>
            <TeamBadge name={t.name} badge={t.badge} size={32} />
            <span className="font-medium">{t.name} <span className="text-xs uppercase tracking-wider text-stone-500">· {t.division}</span></span>
          </span>
          {result.total > 20 && <span className="text-sm text-stone-300">{t.votes.toLocaleString("es-ES")} {t.votes === 1 ? "voto" : "votos"}</span>}
        </li>
      ))}
    </ol>
  );
}

export function FanRankingMini() {
  const { result, error } = useFanTally();
  return (
    <div>
      <p className="text-xs uppercase tracking-widest text-stone-500">Sé de los primeros ciudadanos en votar</p>
      <div className="mt-5">
        {error ? <p className="text-stone-300" role="status">{error}</p>
          : result ? <Ranking result={result} limit={5} />
          : <p className="text-stone-400" role="status">Cargando ranking…</p>}
      </div>
      <Link href="/guerra-de-aficiones" className="mt-5 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">Defiende a tu afición →</Link>
    </div>
  );
}

export default function FanWar() {
  const { result, setResult, error, setError } = useFanTally();
  const [voted, setVoted] = useState<string | null>(null);
  const [choice, setChoice] = useState("");
  const [query, setQuery] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("lrf-voto-aficiones");
    if (saved && teamById(saved)) setVoted(saved);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? teams.filter((t) => t.name.toLowerCase().includes(q)) : teams;
  }, [query]);

  async function vote() {
    if (!choice || voted || sending) return;
    setSending(true);
    setError(null);
    try {
      const r = await fetch("/api/votos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ poll: "aficiones", option: choice }),
      });
      if (!r.ok) throw new Error();
      const d = await r.json();
      setResult({ tally: d.tally, total: d.total, shared: d.shared });
      setVoted(choice);
      window.localStorage.setItem("lrf-voto-aficiones", choice);
      recordVote("aficiones");
      void awardPoints("voto-aficiones", PUNTOS.voto);
    } catch {
      setError("No se pudo registrar tu voto. Inténtalo de nuevo.");
    } finally {
      setSending(false);
    }
  }

  const input = "w-full rounded-xl border border-[#2a2a30] bg-[#0b0b0d] px-4 py-3 text-white placeholder:text-stone-500";
  return (
    <div className="grid gap-8">
      <div className="card p-6">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Defiende tus colores</h2>
        {voted ? (
          <p className="mt-3 text-stone-300" role="status">
            <span className="inline-flex items-center gap-2 align-middle">
              {teamById(voted) && <TeamBadge name={teamById(voted)!.name} badge={teamById(voted)!.badge} size={28} />}
              Ya defiendes a <strong className="text-[#f0d98c]">{teamById(voted)?.name}</strong>. Tu voto cuenta en el ranking de abajo.
            </span>
          </p>
        ) : (
          <>
            <p className="mt-3 text-stone-300">Un voto por lector. Elige tu equipo de Primera o Segunda y suma para tu hinchada.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="sr-only" htmlFor="buscar-equipo">Buscar equipo</label>
              <input id="buscar-equipo" className={input} placeholder="Busca tu equipo…" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <label className="mt-3 block text-sm font-medium">Tu afición
              <select className={`${input} mt-1 min-h-12`} value={choice} onChange={(e) => setChoice(e.target.value)}>
                <option value="">Elige un equipo…</option>
                {(["Primera", "Segunda"] as const).map((div) => (
                  <optgroup key={div} label={`${div} División`}>
                    {filtered.filter((t) => t.division === div).map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <button type="button" disabled={!choice || sending} onClick={vote} className="btn-gold mt-4 min-h-12 rounded-full px-6 disabled:opacity-60">
              {sending ? "Votando…" : "Votar por mi afición"}
            </button>
          </>
        )}
        {voted && teamById(voted) && (
          <div className="mt-5 rounded-2xl border border-[#d4af37]/40 bg-[#d4af37]/10 p-4">
            <p className="font-semibold text-white">Tu afición necesita refuerzos. Reta a un amigo en un toque:</p>
            <Compartir destacado className="mt-3" etiqueta="Retar a mi gente"
              texto={`Yo ya defiendo a ${teamById(voted)!.name} en la Guerra de Aficiones${result && result.total > 20 ? ` (${(result.tally[voted] ?? 0).toLocaleString("es-ES")} votos reales)` : ""}. ¿Tu hinchada puede superarnos? Vota por la tuya:`} />
          </div>
        )}
        {error && <p className="mt-3 text-red-300" role="status">{error}</p>}
      </div>
      <div>
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Ranking de aficiones</h2>
        <p className="mt-1 text-sm text-stone-400">
          {result
            ? result.total > 20
              ? `${result.total.toLocaleString("es-ES")} votos de lectores. Los 42 equipos de Primera y Segunda, ordenados por votos reales.`
              : "Sé de los primeros ciudadanos en votar. Los 42 equipos de Primera y Segunda, ordenados por votos reales."
            : "Cargando ranking…"}
        </p>
        <div className="mt-5">
          {result ? <Ranking result={result} /> : !error && <p className="text-stone-400" role="status">Cargando…</p>}
        </div>
        <p className="mt-4 text-sm text-stone-500">Escudos de los equipos vía TheSportsDB; pertenecen a sus respectivos clubes.</p>
      </div>
    </div>
  );
}
