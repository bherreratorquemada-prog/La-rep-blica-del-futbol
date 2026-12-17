import SectionHero from "@/components/SectionHero";
import Quiz from "@/components/Quiz";
import AdSlot from "@/components/AdSlot";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Laboratorio: juegos y trivias de fútbol", "Juega a trivias y desafíos de fútbol español y suma puntos para tu afición.", "/laboratorio");

export default function Laboratorio() {
  return (
    <>
      <SectionHero kicker="A jugar" title="Laboratorio" lead="Trivias, desafíos y experimentos futbolísticos. Empieza con la trivia de calentamiento: cuatro preguntas, sin registro." />
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Quiz />
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <article className="card p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold uppercase">Adivina el once</h2>
            <p className="mt-2 text-stone-300">Próximamente: reconstruye alineaciones históricas con pistas.</p>
          </article>
          <article className="card p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold uppercase">Duelo de penaltis</h2>
            <p className="mt-2 text-stone-300">Próximamente: reta a otra afición desde los once metros.</p>
          </article>
        </div>
      </section>
      <AdSlot />
    </>
  );
}
