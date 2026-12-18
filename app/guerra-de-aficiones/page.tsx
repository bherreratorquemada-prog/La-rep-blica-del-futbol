import SectionHero from "@/components/SectionHero";
import FanWar from "@/components/FanWar";
import DueloAficiones from "@/components/DueloAficiones";
import AdSlot from "@/components/AdSlot";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Guerra de Aficiones: ranking real de hinchadas",
  "Vota por tu afición entre los 42 equipos de Primera y Segunda División y sigue el ranking real de hinchadas de la República.",
  "/guerra-de-aficiones"
);

export default function Guerra() {
  return (
    <>
      <SectionHero kicker="Defiende tus colores" title="Guerra de Aficiones" lead="Los 42 equipos de Primera y Segunda, un voto por lector y un ranking que se mueve solo con votos reales. Que gane la afición que más siente." />
      <section className="mx-auto grid max-w-4xl gap-8 px-4 py-12 sm:px-6">
        <DueloAficiones />
        <FanWar />
      </section>
      <AdSlot />
    </>
  );
}
