import SectionHero from "@/components/SectionHero";
import VoteCard from "@/components/VoteCard";
import AdSlot from "@/components/AdSlot";
import { tribunalCase, tribunalCases, tribunalCaseTitles } from "@/lib/polls";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Tribunal Supremo: juzga las polémicas", "Polémicas, fichajes y entrenadores en el banquillo. Dicta sentencia con tu voto real: culpable o inocente.", "/tribunal-supremo");

export default function Tribunal() {
  return (
    <>
      <SectionHero kicker="Justicia de grada" title="Tribunal Supremo" lead="Polémicas, fichajes, jugadores y entrenadores pasan por el banquillo. Tú eres juez y jurado, y el veredicto se forma con los votos reales de los lectores." />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="card border-[#8b1e1e]/60 p-6 sm:p-8" style={{ background: "linear-gradient(160deg,#221014,#101013)" }}>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-300">Caso de la semana</p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold">{tribunalCase.title}</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-stone-300">{tribunalCase.body}</p>
          <div className="mt-6 max-w-xl">
            <VoteCard poll={tribunalCase} kicker="Tribunal Supremo · Dicta sentencia" />
          </div>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {tribunalCases.map((c) => (
            <article key={c.id} className="grid content-start gap-4">
              <div className="card p-6">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-300">En el banquillo</p>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold">{tribunalCaseTitles[c.id]}</h3>
                <p className="mt-2 text-stone-300">{c.charge}</p>
              </div>
              <VoteCard poll={c} kicker="Tribunal Supremo · Veredicto" />
            </article>
          ))}
        </div>
      </section>
      <AdSlot />
    </>
  );
}
