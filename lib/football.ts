// Datos reales de Primera y Segunda División desde TheSportsDB
// (clave pública gratuita de la propia API; sin clave personal).
// Caché de 1 hora vía revalidación de Next. Si la fuente falla, se
// devuelve null y la página muestra un aviso: nunca datos inventados.

const API = "https://www.thesportsdb.com/api/v1/json/123";
export const FOOTBALL_SOURCE = "TheSportsDB";

export type Standing = {
  rank: number;
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  points: number;
  form: string;
  badge: string;
  updatedAt: string;
};

export type Match = {
  id: string;
  date: string; // ISO
  home: string;
  away: string;
  homeBadge: string;
  awayBadge: string;
  homeScore: number | null;
  awayScore: number | null;
  round: string;
};

export type LeagueData = {
  id: string;
  name: string;
  shortName: string;
  season: string;
  table: Standing[];
  next: Match[];
  last: Match[];
};

function currentSeason(now = new Date()): string {
  const y = now.getFullYear();
  // La temporada española arranca en agosto.
  return now.getMonth() >= 6 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
}

async function fetchJson(url: string): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const score = (v: unknown) => (v === null || v === undefined || v === "" ? null : num(v));
// La API devuelve el escudo con sufijo /tiny (miniatura); sin él es el tamaño completo.
const badge = (v: unknown) => String(v ?? "").replace(/\/tiny$/, "");

function toMatches(raw: unknown): Match[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((e) => {
      const ev = e as Record<string, unknown>;
      return {
        id: String(ev.idEvent ?? ""),
        date: String(ev.strTimestamp ?? ev.dateEvent ?? ""),
        home: String(ev.strHomeTeam ?? ""),
        away: String(ev.strAwayTeam ?? ""),
        homeBadge: badge(ev.strHomeTeamBadge),
        awayBadge: badge(ev.strAwayTeamBadge),
        homeScore: score(ev.intHomeScore),
        awayScore: score(ev.intAwayScore),
        round: String(ev.intRound ?? ""),
      };
    })
    .filter((m) => m.home && m.away);
}

async function league(id: string, name: string, shortName: string): Promise<LeagueData | null> {
  const season = currentSeason();
  const [tableJson, nextJson, lastJson] = await Promise.all([
    fetchJson(`${API}/lookuptable.php?l=${id}&s=${season}`),
    fetchJson(`${API}/eventsnextleague.php?id=${id}`),
    fetchJson(`${API}/eventspastleague.php?id=${id}`),
  ]);
  const rawTable = tableJson?.table;
  if (!Array.isArray(rawTable) || rawTable.length === 0) return null;
  const table: Standing[] = rawTable.map((r) => {
    const row = r as Record<string, unknown>;
    return {
      rank: num(row.intRank),
      team: String(row.strTeam ?? ""),
      played: num(row.intPlayed),
      won: num(row.intWin),
      drawn: num(row.intDraw),
      lost: num(row.intLoss),
      goalsFor: num(row.intGoalsFor),
      goalsAgainst: num(row.intGoalsAgainst),
      goalDiff: num(row.intGoalDifference),
      points: num(row.intPoints),
      form: String(row.strForm ?? ""),
      badge: badge(row.strBadge),
      updatedAt: String(row.dateUpdated ?? ""),
    };
  }).filter((r) => r.team);
  if (table.length === 0) return null;
  table.sort((a, b) => a.rank - b.rank);
  return {
    id,
    name,
    shortName,
    season: season.replace("-", "/"),
    table,
    next: toMatches(nextJson?.events).slice(0, 10),
    last: toMatches(lastJson?.events).slice(0, 10),
  };
}

export async function getLeagues(): Promise<{ primera: LeagueData | null; segunda: LeagueData | null }> {
  const [primera, segunda] = await Promise.all([
    league("4335", "Primera División", "Primera"),
    league("4400", "Segunda División", "Segunda"),
  ]);
  return { primera, segunda };
}

export function monogram(team: string): string {
  const words = team.replace(/^(FC|CF|CD|UD|SD|RCD|CA|AD|RC)\s+/i, "").split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
