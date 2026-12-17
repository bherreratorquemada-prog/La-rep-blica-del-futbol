import SectionHero from "@/components/SectionHero";
import { multiverse } from "@/lib/data";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Multiverso: la historia alternativa del fútbol", "Escenarios alternativos de la historia del fútbol español generados con inteligencia artificial.", "/multiverso");

export default function Multiverso() {
  return (
    <>
      <SectionHero kicker="Realidades paralelas" title="Multiverso" lead="¿Y si aquel gol hubiera valido? La IA reescribe temporadas enteras y tú exploras las ligas que nunca existieron. Escenarios ficticios de demostración." />
      <section className="mx-auto grid max-w-7xl gap-5 px-4 py-12 sm:px-6 md:grid-cols-3">
        {multiverse.map((m) => (
          <article key={m.title} className="card p-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">{m.tag}</p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">{m.title}</h2>
            <p className="mt-3 leading-relaxed text-stone-300">{m.body}</p>
          </article>
        ))}
      </section>
    </>
  );
}
