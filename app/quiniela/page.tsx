import SectionHero from "@/components/SectionHero";
import AdSlot from "@/components/AdSlot";
import Quiniela from "@/components/Quiniela";
import { getDatosJuego } from "@/lib/datosJuego";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Quiniela semanal de Primera y Segunda",
  "Haz tu quiniela 1X2 con los próximos partidos reales de Primera y Segunda División, suma 3 puntos por acierto y compite en la clasificación de la jornada.",
  "/quiniela"
);
export const revalidate = 3600;

export default async function QuinielaPage() {
  const { partidos, resultados, fuentes, hayDatos } = await getDatosJuego();
  return (
    <>
      <SectionHero
        kicker="Juega cada jornada"
        title="Quiniela semanal"
        lead="Pronostica 1, X o 2 en los próximos partidos reales de Primera y Segunda. Tres puntos por acierto, clasificación de la jornada y general, y puntos de ciudadano por jugar."
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {hayDatos ? (
          <Quiniela partidos={partidos} resultados={resultados} />
        ) : (
          <p className="card p-6 text-stone-300" role="status">
            Ahora mismo no se pudieron cargar los próximos partidos. Vuelve a intentarlo en unos minutos; preferimos no mostrar una quiniela antes que inventar partidos.
          </p>
        )}
        <p className="mt-8 text-sm text-stone-500">
          Partidos y resultados vía {fuentes.join(" y ") || "la fuente de datos deportivos"}.
          Escudos vía TheSportsDB; pertenecen a sus respectivos clubes.
        </p>
      </section>
      <AdSlot />
    </>
  );
}
