"use client";
import { useState } from "react";
import SectionHero from "@/components/SectionHero";
import { controversy } from "@/lib/data";

const cases = [
  { title: "El fichaje millonario que no rindió", charge: "Acusado de pasearse por el campo durante media temporada." },
  { title: "El entrenador del autobús", charge: "Acusado de defender con once y aburrir a todo un país." },
  { title: "La celebración provocadora", charge: "Acusada de encender a la grada rival en el minuto 93." },
];

export default function Tribunal() {
  const [verdict, setVerdict] = useState<string | null>(null);
  return (
    <>
      <SectionHero kicker="Justicia de grada" title="Tribunal Supremo" lead="Polémicas, fichajes, jugadores y entrenadores pasan por el banquillo. Tú eres juez y jurado. Casos ficticios de demostración." />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <article className="card border-[#8b1e1e]/60 p-6 sm:p-8" style={{ background: "linear-gradient(160deg,#221014,#101013)" }}>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-300">Caso de la semana · Demo</p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold">{controversy.title}</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-stone-300">{controversy.body}</p>
          <div className="mt-6 flex flex-wrap gap-4">
            <button type="button" onClick={() => setVerdict("culpable")} className="min-h-12 rounded-full bg-[#8b1e1e] px-7 font-bold text-white transition hover:bg-[#b91c1c]">Culpable</button>
            <button type="button" onClick={() => setVerdict("inocente")} className="btn-gold min-h-12 rounded-full px-7">Inocente</button>
          </div>
          <p role="status" className="mt-4 text-stone-300">
            {verdict ? `Tu sentencia demo: ${verdict}. El veredicto de la comunidad va ${controversy.guilty}% culpable / ${controversy.innocent}% inocente.` : `Veredicto provisional de la comunidad (demo): ${controversy.guilty}% culpable / ${controversy.innocent}% inocente.`}
          </p>
        </article>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {cases.map((c) => (
            <article key={c.title} className="card p-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-300">En el banquillo · Demo</p>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold">{c.title}</h3>
              <p className="mt-2 text-stone-300">{c.charge}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
