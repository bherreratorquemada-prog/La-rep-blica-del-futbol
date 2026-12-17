import SectionHero from "@/components/SectionHero";
import { fanRanking, DEMO } from "@/lib/data";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Guerra de Aficiones: ranking de hinchadas", "Competiciones y rankings entre aficiones de Primera y Segunda División. Defiende tus colores.", "/guerra-de-aficiones");

export default function Guerra() {
  return (
    <>
      <SectionHero kicker="Defiende tus colores" title="Guerra de Aficiones" lead="Cada voto, cada juego y cada acierto suma para tu hinchada. Que gane la afición que más siente. Ranking ficticio de demostración." />
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ol className="grid gap-4">
          {fanRanking.map((f, i) => (
            <li key={f.team} className="card flex flex-wrap items-center justify-between gap-3 p-5">
              <span className="font-[family-name:var(--font-display)] text-xl font-semibold">
                <span className="gold-text mr-3 text-2xl">{i + 1}</span>{f.team}
              </span>
              <span className="text-stone-300">{f.points.toLocaleString("es-ES")} puntos · <span className="font-semibold text-[#f0d98c]">{f.trend}</span></span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-stone-500">{DEMO}. Los nombres de aficiones son genéricos; no usamos escudos ni marcas de clubes.</p>
      </section>
    </>
  );
}
