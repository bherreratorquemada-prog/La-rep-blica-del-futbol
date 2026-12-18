import SectionHero from "@/components/SectionHero";
import VoteCard from "@/components/VoteCard";
import MultiverseGenerator from "@/components/MultiverseGenerator";
import AdSlot from "@/components/AdSlot";
import { multiversePolls } from "@/lib/polls";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Multiverso: la historia alternativa del fútbol",
  "Escenarios de historia alternativa del fútbol español que se deciden con votos reales, y un generador de universos con tus equipos.",
  "/multiverso"
);

export default function Multiverso() {
  return (
    <>
      <SectionHero kicker="Realidades paralelas" title="Multiverso" lead="¿Y si aquel gol hubiera valido? Explora las ligas que nunca existieron: cada escenario se decide con los votos reales de los lectores, y el generador crea tu propio universo con los equipos que elijas." />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <MultiverseGenerator />
      </section>
      <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-12 sm:px-6 lg:grid-cols-2" aria-label="Escenarios del Multiverso">
        {multiversePolls.map((s) => (
          <article key={s.id} className="grid gap-4">
            <div className="card p-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">{s.tag}</p>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">{s.title}</h2>
              <p className="mt-3 leading-relaxed text-stone-300">{s.body}</p>
            </div>
            <VoteCard poll={s} kicker="Multiverso · Votación activa" />
          </article>
        ))}
      </section>
      <AdSlot />
    </>
  );
}
