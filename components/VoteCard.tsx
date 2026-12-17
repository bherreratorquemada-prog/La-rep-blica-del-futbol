"use client";
import { useState } from "react";

type Poll = { id: string; question: string; options: { id: string; label: string; votes: number }[] };

export default function VoteCard({ poll, demo = true }: { poll: Poll; demo?: boolean }) {
  const [voted, setVoted] = useState<string | null>(null);
  const total = poll.options.reduce((s, o) => s + o.votes, 0) + (voted ? 1 : 0);
  return (
    <div className="card p-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">Parlamento · Votación activa{demo ? " · Demo" : ""}</p>
      <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">{poll.question}</h3>
      <div className="mt-5 grid gap-3">
        {poll.options.map((o) => {
          const votes = o.votes + (voted === o.id ? 1 : 0);
          const pct = Math.round((votes / total) * 100);
          return (
            <button key={o.id} type="button" disabled={!!voted} onClick={() => setVoted(o.id)}
              className="relative min-h-12 overflow-hidden rounded-xl border border-[#2a2a30] text-left transition enabled:hover:border-[#d4af37]"
              aria-pressed={voted === o.id}>
              {voted && <span className="absolute inset-y-0 left-0 bg-[#d4af37]/20" style={{ width: `${pct}%` }} aria-hidden="true" />}
              <span className="relative flex items-center justify-between px-4 py-3 font-medium">
                <span>{o.label}{voted === o.id ? " ✓" : ""}</span>
                {voted && <span className="font-bold text-[#f0d98c]">{pct}%</span>}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-stone-400" role="status">
        {voted ? `Voto registrado en esta demo. ${total.toLocaleString("es-ES")} votos.` : `${total.toLocaleString("es-ES")} votos de demostración. Elige una opción.`}
      </p>
    </div>
  );
}
