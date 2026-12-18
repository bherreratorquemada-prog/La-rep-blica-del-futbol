import SectionHero from "@/components/SectionHero";
import AdSlot from "@/components/AdSlot";
import Predicciones from "@/components/Predicciones";
import { getDatosJuego } from "@/lib/datosJuego";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Predicciones con puntos de Primera y Segunda",
  "Apuesta puntos virtuales, sin dinero real, al ganador y a los goles de los próximos partidos reales de Primera y Segunda. Si aciertas, recibes el doble.",
  "/predicciones"
);
export const revalidate = 3600;

export default async function PrediccionesPage() {
  const { partidos, resultados, fuentes, hayDatos } = await getDatosJuego();
  // Preguntas sobre los partidos más cercanos de cada liga (5 + 5),
  // para que la página sea jugable de un vistazo.
  const primera = partidos.filter((p) => p.liga === "Primera División").slice(0, 5);
  const segunda = partidos.filter((p) => p.liga === "Segunda División").slice(0, 5);
  const seleccion = [...primera, ...segunda].sort((a, b) => a.fecha.localeCompare(b.fecha));
  return (
    <>
      <SectionHero
        kicker="Puntos virtuales · Sin dinero real"
        title="Predicciones"
        lead="¿Quién gana? ¿Habrá más de 2 goles? Apuesta tus puntos virtuales en partidos reales de Primera y Segunda: si aciertas recibes el doble, si fallas pierdes lo apostado."
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {hayDatos && seleccion.length > 0 ? (
          <Predicciones partidos={seleccion} resultados={resultados} />
        ) : (
          <p className="card p-6 text-stone-300" role="status">
            Ahora mismo no se pudieron cargar los próximos partidos. Vuelve a intentarlo en unos minutos; preferimos no mostrar predicciones antes que inventar partidos.
          </p>
        )}
        <p className="mt-8 text-sm text-stone-500">
          Partidos y resultados vía {fuentes.join(" y ") || "la fuente de datos deportivos"}.
          Escudos vía TheSportsDB; pertenecen a sus respectivos clubes.
          Los puntos son de juego, sin valor monetario.
        </p>
      </section>
      <AdSlot />
    </>
  );
}
