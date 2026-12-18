import SectionHero from "@/components/SectionHero";
import AdSlot from "@/components/AdSlot";
import ArticleBrowser from "@/components/ArticleBrowser";
import CategoryChips from "@/components/CategoryChips";
import { getArticulosVigentes } from "@/lib/articulosDb";

export const revalidate = 300;
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Artículos: cultura e historia del fútbol español",
  "Artículos originales de La República del Fútbol sobre Segunda División, derbis, VAR, cantera, aficiones viajeras, estadios históricos y la economía de los clubes modestos. Busca por palabra o navega por categorías.",
  "/articulos"
);

export default async function Articulos() {
  const articles = await getArticulosVigentes();
  return (
    <>
      <SectionHero
        kicker="La redacción"
        title="Artículos"
        lead="Cultura, historia y análisis del fútbol español, escritos por la redacción de la República. Busca por palabra o entra por categoría: Segunda División, aficiones, arbitraje, economía, cantera e historia."
      />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6" aria-labelledby="lista-articulos">
        <h2 id="lista-articulos" className="sr-only">Buscar y explorar artículos</h2>
        <CategoryChips active={null} articles={articles} />
        <div className="mt-8">
          <ArticleBrowser articles={articles} />
        </div>
      </section>
      <AdSlot />
    </>
  );
}
