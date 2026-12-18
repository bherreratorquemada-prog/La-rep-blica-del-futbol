"use client";
import { useEffect, useState } from "react";
import type { Poll } from "@/lib/polls";
import { recordVote } from "@/lib/activity";
import { awardPoints } from "@/lib/puntos";
import { PUNTOS } from "@/lib/juegos";

type Result = { tally: Record<string, number>; total: number; shared: boolean };

export default function VoteCard({ poll, kicker = "Parlamento · Votación activa" }: { poll: Poll; kicker?: string }) {
  const [voted, setVoted] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(`lrf-voto-${poll.id}`);
    if (saved && poll.options.some((o) => o.id === saved)) setVoted(saved);
    fetch(`/api/votos?poll=${encodeURIComponent(poll.id)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d) => setResult({ tally: d.tally, total: d.total, shared: d.shared }))
      .catch(() => setError("No se pudieron cargar los resultados ahora mismo."));
  }, [poll]);

  async function vote(optionId: string) {
    if (voted || sending) return;
    setSending(true);
    setError(null);
    try {
      const r = await fetch("/api/votos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ poll: poll.id, option: optionId }),
      });
      if (!r.ok) throw new Error();
      const d = await r.json();
      setResult({ tally: d.tally, total: d.total, shared: d.shared });
      setVoted(optionId);
      window.localStorage.setItem(`lrf-voto-${poll.id}`, optionId);
      recordVote(poll.id);
      void awardPoints(`voto-${poll.id}`, PUNTOS.voto);
    } catch {
      setError("No se pudo registrar tu voto. Inténtalo de nuevo.");
    } finally {
      setSending(false);
    }
  }

  const showResults = Boolean(voted && result);
  return (
    <div className="card p-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">{kicker}</p>
      <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">{poll.question}</h3>
      <div className="mt-5 grid gap-3">
        {poll.options.map((o) => {
          const votes = result?.tally[o.id] ?? 0;
          const pct = result && result.total > 0 ? Math.round((votes / result.total) * 100) : 0;
          return (
            <button key={o.id} type="button" disabled={!!voted || sending} onClick={() => vote(o.id)}
              className="relative min-h-12 overflow-hidden rounded-xl border border-[#2a2a30] text-left transition enabled:hover:border-[#d4af37]"
              aria-pressed={voted === o.id}>
              {showResults && <span className="absolute inset-y-0 left-0 bg-[#d4af37]/20" style={{ width: `${pct}%` }} aria-hidden="true" />}
              <span className="relative flex items-center justify-between px-4 py-3 font-medium">
                <span>{o.label}{voted === o.id ? " ✓" : ""}</span>
                {showResults && <span className="font-bold text-[#f0d98c]">{pct}%</span>}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-stone-400" role="status">
        {error
          ? error
          : voted
            ? result
              ? `Voto registrado. ${result.total.toLocaleString("es-ES")} ${result.total === 1 ? "voto" : "votos"} de lectores${result.shared ? "" : " en esta sesión del servidor (recuento aún no permanente)"}.`
              : "Voto registrado. Cargando resultados…"
            : result
              ? `${result.total.toLocaleString("es-ES")} ${result.total === 1 ? "voto" : "votos"} de lectores. Elige una opción.`
              : "Cargando votación…"}
      </p>
    </div>
  );
}
