"use client";
import { useState } from "react";
import { teams, teamById } from "@/lib/teams";
import TeamBadge from "@/components/TeamBadge";

// Generador de universos: plantillas propias que combinan equipos reales.
// Es un juego de historia alternativa: lo que genera es ficción del lector,
// presentada como juego, nunca como información deportiva.
const twists = [
  {
    id: "gol-anulado",
    label: "El gol anulado que sí valió",
    story: (a: string, b: string) =>
      `Minuto 93. El gol de ${a} sube al marcador y el VAR ni parpadea. Esos dos puntos extra cambian el invierno: ${b} entra en barrena, su entrenador cae en febrero y la grada de ${a} empieza a cantar aquello de «sí se puede». La temporada se reescribe sola, jornada a jornada, hasta una última fecha en la que medio país mira dos partidos a la vez.`,
  },
  {
    id: "fichaje-rival",
    label: "La estrella firma por el rival",
    story: (a: string, b: string) =>
      `La estrella de ${a} posa con la camiseta de ${b}. El derbi se convierte en juicio público: cada balón que toca quema, cada gol se celebra mirando a la grada que antes le aplaudía. ${a} reinventa su ataque con cantera y orgullo; ${b} descubre que fichar talento es fácil y gestionar el terremoto, no tanto.`,
  },
  {
    id: "sin-var",
    label: "Una temporada sin VAR",
    story: (a: string, b: string) =>
      `Sin sala de revisión, el partido entre ${a} y ${b} se decide como antes: un penalti dudoso, una protesta en corro y un linier con el banderín temblando. La polémica vuelve a los bares el lunes por la mañana y cada afición construye su propia tabla moral de puntos robados.`,
  },
  {
    id: "cantera",
    label: "Solo cantera, nada de fichajes",
    story: (a: string, b: string) =>
      `Mercado cerrado para todos: ${a} y ${b} solo pueden jugar con futbolistas de su cantera. De repente, el filial es el primer equipo, los juveniles debutan con 17 años y la liga se convierte en un concurso de academias. Gana quien mejor forma, no quien más gasta.`,
  },
  {
    id: "ascenso-directo",
    label: "Cuatro ascensos directos",
    story: (a: string, b: string) =>
      `Sin playoff, cada jornada de abril es una final. ${a} defiende la cuarta plaza como un título y ${b} necesita ganar y esperar tres carambolas. El último domingo, cuatro estadios celebran a la vez y el quinto clasificado se queda mirando la fiesta desde la puerta.`,
  },
];

export default function MultiverseGenerator() {
  const [teamA, setTeamA] = useState("");
  const [teamB, setTeamB] = useState("");
  const [twist, setTwist] = useState(twists[0].id);
  const [story, setStory] = useState<string | null>(null);

  const name = (id: string) => teams.find((t) => t.id === id)?.name ?? "";
  const input = "mt-1 w-full rounded-xl border border-[#2a2a30] bg-[#0b0b0d] px-4 py-3 text-white";

  function teamSelect(label: string, value: string, set: (v: string) => void) {
    return (
      <label className="text-sm font-medium">{label}
        <select className={`${input} min-h-12`} value={value} onChange={(e) => set(e.target.value)}>
          <option value="">Elige un equipo…</option>
          {(["Primera", "Segunda"] as const).map((div) => (
            <optgroup key={div} label={`${div} División`}>
              {teams.filter((t) => t.division === div).map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
    );
  }

  function generate() {
    if (!teamA || !teamB || teamA === teamB) return;
    const t = twists.find((x) => x.id === twist) ?? twists[0];
    setStory(t.story(name(teamA), name(teamB)));
  }

  return (
    <div className="card p-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">Crea tu universo</p>
      <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">Generador de realidades paralelas</h2>
      <p className="mt-2 text-stone-300">
        Elige dos equipos reales y un giro de guion. El generador escribe tu historia alternativa al instante:
        es un juego de imaginación, no una noticia.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {teamSelect("Equipo protagonista", teamA, setTeamA)}
        {teamSelect("Equipo rival", teamB, setTeamB)}
        <label className="text-sm font-medium">Giro de guion
          <select className={`${input} min-h-12`} value={twist} onChange={(e) => setTwist(e.target.value)}>
            {twists.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </label>
      </div>
      {teamA && teamA === teamB && <p className="mt-3 text-red-300" role="status">Elige dos equipos distintos.</p>}
      <button type="button" disabled={!teamA || !teamB || teamA === teamB} onClick={generate}
        className="btn-gold mt-5 min-h-12 rounded-full px-6 disabled:opacity-60">
        Abrir este universo
      </button>
      {story && (
        <div className="mt-6 rounded-xl border border-[#d4af37]/40 bg-[#d4af37]/5 p-5" role="status">
          <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">
            Tu universo ·
            {teamById(teamA) && <TeamBadge name={name(teamA)} badge={teamById(teamA)!.badge} size={24} />}
            {name(teamA)} ×
            {teamById(teamB) && <TeamBadge name={name(teamB)} badge={teamById(teamB)!.badge} size={24} />}
            {name(teamB)}
          </p>
          <p className="mt-3 leading-relaxed text-stone-200">{story}</p>
        </div>
      )}
    </div>
  );
}
