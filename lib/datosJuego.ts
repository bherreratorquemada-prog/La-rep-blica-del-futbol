// Partidos reales para Quiniela y Predicciones, desde la misma fuente
// que /resultados (Football Charts, con reserva TheSportsDB).
import { getLeagues, type LeagueData } from "./football";
import { clavePartido, type PartidoJuego, type ResultadoJuego } from "./juegos";

export type DatosJuego = {
  partidos: PartidoJuego[];
  resultados: ResultadoJuego[];
  fuentes: string[];
  hayDatos: boolean;
};

const normalizar = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

function deLiga(liga: LeagueData | null): { partidos: PartidoJuego[]; resultados: ResultadoJuego[] } {
  if (!liga) return { partidos: [], resultados: [] };
  const stats = new Map(
    liga.table.map((t) => [
      normalizar(t.team),
      { posicion: t.rank, puntos: t.points, forma: t.form ?? "" },
    ])
  );
  return {
    partidos: liga.next.map((m) => ({
      clave: clavePartido(m.home, m.away),
      liga: liga.name,
      fecha: m.date,
      local: m.home,
      visitante: m.away,
      escudoLocal: m.homeBadge,
      escudoVisitante: m.awayBadge,
      statsLocal: stats.get(normalizar(m.home)),
      statsVisitante: stats.get(normalizar(m.away)),
    })),
    resultados: liga.last
      .filter((m) => m.homeScore !== null && m.awayScore !== null)
      .map((m) => ({
        clave: clavePartido(m.home, m.away),
        local: m.home,
        visitante: m.away,
        golesLocal: m.homeScore as number,
        golesVisitante: m.awayScore as number,
      })),
  };
}

export async function getDatosJuego(): Promise<DatosJuego> {
  const { primera, segunda } = await getLeagues();
  const a = deLiga(primera);
  const b = deLiga(segunda);
  const partidos = [...a.partidos, ...b.partidos].sort((x, y) => x.fecha.localeCompare(y.fecha));
  const fuentes = [primera, segunda]
    .filter(Boolean)
    .map((l) => l!.source)
    .filter((v, i, arr) => arr.indexOf(v) === i);
  return {
    partidos,
    resultados: [...a.resultados, ...b.resultados],
    fuentes,
    hayDatos: partidos.length > 0,
  };
}
