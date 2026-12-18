import type { Standing } from "./football";

// Índice República: índice de juego calculado SOLO con datos reales de la
// clasificación (Football Charts, con TheSportsDB de reserva). No es un mercado financiero ni hay dinero.
//
// Fórmula (explicada también en la página de la Bolsa):
//   Índice = 500
//          + 10 × puntos
//          + 5 × diferencia de goles
//          + forma reciente (últimos 5 partidos: victoria +15, empate +5, derrota −10)
// La «tendencia» es el componente de forma: sube si el equipo viene ganando.

export type IndexEntry = {
  team: string;
  rank: number;
  points: number;
  goalDiff: number;
  form: string;
  formPoints: number;
  index: number;
  badge: string;
};

export function formPoints(form: string): number {
  return [...form.toUpperCase()].slice(-5).reduce((sum, r) => {
    if (r === "W") return sum + 15;
    if (r === "D") return sum + 5;
    if (r === "L") return sum - 10;
    return sum;
  }, 0);
}

export function republicaIndex(row: Standing): IndexEntry {
  const fp = formPoints(row.form);
  return {
    team: row.team,
    rank: row.rank,
    points: row.points,
    goalDiff: row.goalDiff,
    form: row.form,
    formPoints: fp,
    index: 500 + 10 * row.points + 5 * row.goalDiff + fp,
    badge: row.badge,
  };
}

export function indexTable(table: Standing[]): IndexEntry[] {
  return table.map(republicaIndex).sort((a, b) => b.index - a.index);
}
