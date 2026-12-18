import SectionHero from "@/components/SectionHero";
import AdSlot from "@/components/AdSlot";
import Ranking from "@/components/Ranking";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Ranking de Ciudadanos",
  "Los ciudadanos con más puntos de La República del Fútbol: vota, comenta, juega la quiniela y acierta predicciones para subir de Ciudadano a Presidente.",
  "/ranking"
);

export default function RankingPage() {
  return (
    <>
      <SectionHero
        kicker="La afición compite"
        title="Ranking de Ciudadanos"
        lead="Cada voto, comentario, quiniela y predicción suma puntos de ciudadano. Sube de nivel: Ciudadano, Diputado, Ministro y Presidente de la República."
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Ranking />
      </section>
      <AdSlot />
    </>
  );
}
