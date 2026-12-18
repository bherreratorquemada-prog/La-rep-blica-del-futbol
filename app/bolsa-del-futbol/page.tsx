import SectionHero from "@/components/SectionHero";
import AdSlot from "@/components/AdSlot";
import { getLeagues, type LeagueData } from "@/lib/football";
import TeamBadge from "@/components/TeamBadge";
import { indexTable } from "@/lib/indice";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Bolsa del Fútbol: Índice República con datos reales",
  "Índice de juego calculado con la clasificación real de Primera y Segunda División: puntos, diferencia de goles y forma reciente.",
  "/bolsa-del-futbol"
);
export const revalidate = 3600;

function IndexLeague({ data }: { data: LeagueData }) {
  const rows = indexTable(data.table);
  return (
    <section aria-labelledby={`indice-${data.id}`} className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h2 id={`indice-${data.id}`} className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
        {data.name} <span className="gold-text">{data.season}</span>
      </h2>
      <div className="gold-line mt-4 max-w-md" aria-hidden="true" />
      <div className="card mt-8 overflow-x-auto p-2 sm:p-4">
        <table className="w-full min-w-[560px] text-left text-sm">
          <caption className="px-3 py-2 text-left text-xs uppercase tracking-widest text-stone-500">
            Índice República de {data.fullTable ? "todos los equipos" : "los equipos en cabeza"} de {data.name}, calculado con datos reales
          </caption>
          <thead>
            <tr className="border-b border-[#2a2a30] text-xs uppercase tracking-widest text-stone-400">
              <th scope="col" className="px-3 py-3">Equipo</th>
              <th scope="col" className="px-3 py-3 text-center">Pos.</th>
              <th scope="col" className="px-3 py-3 text-center">Pts</th>
              <th scope="col" className="px-3 py-3 text-center">Dif. goles</th>
              <th scope="col" className="px-3 py-3 text-center">Forma</th>
              <th scope="col" className="px-3 py-3 text-right">Índice</th>
              <th scope="col" className="px-3 py-3 text-right">Tendencia</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.team} className="border-b border-[#2a2a30]/60 last:border-0">
                <th scope="row" className="px-3 py-3.5">
                  <span className="flex items-center gap-2.5">
                    <TeamBadge name={r.team} badge={r.badge} size={32} />
                    <span className="font-semibold">{r.team}</span>
                  </span>
                </th>
                <td className="px-3 py-3.5 text-center">{r.rank}.º</td>
                <td className="px-3 py-3.5 text-center">{r.points}</td>
                <td className="px-3 py-3.5 text-center">{r.goalDiff > 0 ? `+${r.goalDiff}` : r.goalDiff}</td>
                <td className="px-3 py-3.5 text-center tracking-widest">{r.form.split("").map((x) => (x === "W" ? "V" : x === "D" ? "E" : x === "L" ? "D" : x)).join(" ") || "—"}</td>
                <td className="px-3 py-3.5 text-right font-bold text-[#f0d98c]">{r.index.toLocaleString("es-ES")}</td>
                <td className={`px-3 py-3.5 text-right font-semibold ${r.formPoints >= 0 ? "text-green-400" : "text-red-400"}`}>
                  {r.formPoints >= 0 ? "▲" : "▼"} {r.formPoints > 0 ? "+" : ""}{r.formPoints}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function Bolsa() {
  const { primera, segunda } = await getLeagues();
  return (
    <>
      <SectionHero kicker="Índice República" title="Bolsa del Fútbol" lead="Cada equipo cotiza según su rendimiento real: puntos, diferencia de goles y forma reciente de la clasificación de Primera y Segunda. Es un índice de juego, no un mercado financiero: no hay dinero ni apuestas." />
      <section className="mx-auto max-w-5xl px-4 pt-12 sm:px-6">
        <div className="card p-6">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Cómo se calcula el Índice República</h2>
          <p className="mt-3 leading-relaxed text-stone-300">
            <strong className="text-[#f0d98c]">Índice = 500 + 10 × puntos + 5 × diferencia de goles + forma reciente.</strong>
          </p>
          <p className="mt-2 leading-relaxed text-stone-300">
            La forma reciente suma los últimos cinco partidos de liga: victoria +15, empate +5 y derrota −10.
            Ese componente es la tendencia que ves en cada fila: si un equipo viene ganando, su índice sube;
            si encadena derrotas, baja. Los datos proceden de la clasificación real de la temporada en curso
            y se actualizan periódicamente (cada hora con la fuente gratuita actual; cada seis horas con la clave propia de API-Football).
          </p>
        </div>
      </section>
      {primera ? <IndexLeague data={primera} /> : (
        <p className="mx-auto max-w-5xl px-4 py-10 text-stone-300 sm:px-6" role="status">
          Ahora mismo no se pudieron cargar los datos reales de Primera División, así que el índice no se muestra:
          preferimos no enseñar nada antes que inventar cifras. Vuelve a intentarlo en unos minutos.
        </p>
      )}
      <AdSlot />
      {segunda ? <IndexLeague data={segunda} /> : (
        <p className="mx-auto max-w-5xl px-4 py-10 text-stone-300 sm:px-6" role="status">
          Ahora mismo no se pudieron cargar los datos reales de Segunda División, así que el índice no se muestra:
          preferimos no enseñar nada antes que inventar cifras. Vuelve a intentarlo en unos minutos.
        </p>
      )}
      <p className="mx-auto max-w-5xl px-4 pb-4 text-sm text-stone-500 sm:px-6">
        Datos y escudos de los equipos vía {[primera, segunda].filter(Boolean).map((l) => l!.source).filter((v, i, a) => a.indexOf(v) === i).join(" y ") || "la fuente de datos deportivos"} (los escudos pertenecen a sus clubes). El Índice República es un juego de la casa calculado con esos datos;
        no es un producto financiero ni asesoramiento de inversión.
      </p>
    </>
  );
}
