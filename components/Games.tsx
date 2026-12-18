"use client";
import { useEffect, useMemo, useState } from "react";
import { recordGame } from "@/lib/activity";
import TeamBadge from "@/components/TeamBadge";

export type GuessTeam = {
  team: string; division: string; rank: number; points: number;
  played: number; goalsFor: number; goalsAgainst: number; form: string;
  badge: string;
};

// Duelo de penaltis: elige lado, el portero elige el suyo. Cinco lanzamientos.
export function PenaltyGame() {
  const [round, setRound] = useState(0);
  const [goals, setGoals] = useState(0);
  const [last, setLast] = useState<string | null>(null);
  const done = round >= 5;
  const sides = ["Izquierda", "Centro", "Derecha"];

  function shoot(side: number) {
    if (done) return;
    const keeper = Math.floor(Math.random() * 3);
    const goal = side !== keeper;
    if (goal) setGoals(goals + 1);
    setLast(goal
      ? `¡Gol! Lanzaste a la ${sides[side].toLowerCase()} y el portero se venció a la ${sides[keeper].toLowerCase()}.`
      : `Parada. El portero adivinó tu lanzamiento a la ${sides[side].toLowerCase()}.`);
    const next = round + 1;
    setRound(next);
    if (next >= 5) recordGame();
  }

  function restart() { setRound(0); setGoals(0); setLast(null); }

  return (
    <div className="card p-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">Duelo de penaltis</p>
      <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">Desde los once metros</h3>
      <p className="mt-2 text-stone-300" role="status">
        {done
          ? `Final: ${goals} de 5 penaltis marcados. ${goals >= 4 ? "Sangre fría de campeón." : goals >= 2 ? "Buena tanda, ciudadano." : "El portero te ha ganado el duelo."}`
          : `Lanzamiento ${round + 1} de 5 · Goles: ${goals}. Elige lado.`}
      </p>
      {last && !done && <p className="mt-2 text-[#f0d98c]" role="status">{last}</p>}
      {!done ? (
        <div className="mt-5 grid grid-cols-3 gap-3">
          {sides.map((s, i) => (
            <button key={s} type="button" onClick={() => shoot(i)}
              className="min-h-14 rounded-xl border border-[#2a2a30] px-3 py-3 font-semibold transition hover:border-[#d4af37]">
              {s}
            </button>
          ))}
        </div>
      ) : (
        <button type="button" onClick={restart} className="btn-gold mt-5 min-h-12 rounded-full px-6">Otra tanda</button>
      )}
    </div>
  );
}

// Adivina el equipo con datos reales de la clasificación.
export function GuessTeamGame({ pool }: { pool: GuessTeam[] }) {
  const [seed, setSeed] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [rounds, setRounds] = useState(0);

  const round = useMemo(() => {
    if (pool.length < 4) return null;
    // Semilla simple para que cada ronda sea distinta sin repetir patrón fijo.
    const rand = (n: number) => {
      const x = Math.sin(seed * 9973 + n * 131) * 10000;
      return x - Math.floor(x);
    };
    const target = pool[Math.floor(rand(1) * pool.length)];
    const others = pool.filter((t) => t.team !== target.team)
      .sort((a, b) => rand(a.team.length + a.rank) - rand(b.team.length + b.rank))
      .slice(0, 3);
    const options = [...others, target].sort((a, b) => rand(a.rank * 7) - rand(b.rank * 7));
    return { target, options };
  }, [pool, seed]);

  useEffect(() => { setSeed(Math.floor(Math.random() * 100000) + 1); }, []);

  if (!round) {
    return (
      <div className="card p-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">Adivina el equipo</p>
        <p className="mt-3 text-stone-300" role="status">Ahora mismo no se pudieron cargar los datos reales de la clasificación. Vuelve en unos minutos.</p>
      </div>
    );
  }

  const { target, options } = round;
  const form = target.form.split("").map((r) => (r === "W" ? "V" : r === "D" ? "E" : r === "L" ? "D" : r)).join(" ");

  function pick(team: string) {
    if (picked) return;
    setPicked(team);
    setRounds(rounds + 1);
    if (team === target.team) setScore(score + 1);
    recordGame();
  }

  return (
    <div className="card p-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">Adivina el equipo · Datos reales</p>
      <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">¿Qué equipo es?</h3>
      <ul className="mt-4 grid gap-1.5 text-stone-300">
        <li>Juega en <strong className="text-white">{target.division} División</strong> y va <strong className="text-white">{target.rank}.º</strong> con <strong className="text-white">{target.points} puntos</strong> en {target.played} partidos.</li>
        <li>Ha marcado {target.goalsFor} goles y encajado {target.goalsAgainst}.</li>
        {form && <li>Su racha reciente: <strong className="text-white">{form}</strong> (V victoria, E empate, D derrota).</li>}
      </ul>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {options.map((o) => {
          const state = !picked ? "" : o.team === target.team ? "border-green-500 bg-green-500/10" : o.team === picked ? "border-[#b91c1c] bg-[#8b1e1e]/25" : "opacity-60";
          return (
            <button key={o.team} type="button" disabled={!!picked} onClick={() => pick(o.team)}
              className={`flex min-h-12 items-center gap-3 rounded-xl border border-[#2a2a30] px-4 py-3 text-left font-medium transition enabled:hover:border-[#d4af37] ${state}`}>
              {picked ? (
                <TeamBadge name={o.team} badge={o.badge} size={32} />
              ) : (
                <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#d4af37]/50 bg-[#d4af37]/10 text-[13px] font-bold text-[#f0d98c]">?</span>
              )}
              {o.team}{picked && o.team === target.team ? " ✓" : picked === o.team ? " ✗" : ""}
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-stone-400" role="status">
        {picked
          ? picked === target.team
            ? `¡Correcto! Era ${target.team}. Aciertos: ${score} de ${rounds}.`
            : `Era ${target.team}. Aciertos: ${score} de ${rounds}.`
          : `Aciertos: ${score} de ${rounds}.`}
      </p>
      {picked && (
        <button type="button" onClick={() => { setPicked(null); setSeed(seed + 1); }} className="btn-gold mt-4 min-h-12 rounded-full px-6">
          Siguiente equipo
        </button>
      )}
    </div>
  );
}
