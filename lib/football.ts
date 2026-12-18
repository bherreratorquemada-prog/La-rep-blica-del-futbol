// Datos reales de Primera y Segunda División.
//
// Fuente principal: Football Charts (football-charts.com), API pública
// gratuita: sin clave permite 25 peticiones/día por IP y cubre la
// temporada actual y la anterior de LaLiga (spain1) y LaLiga2 (spain2)
// con la clasificación COMPLETA. Con clave gratuita propia
// (FOOTBALL_CHARTS_API_KEY, registro en football-charts.com/developers)
// el límite sube a 200/día. Caché de 12 h: 3 peticiones por liga y
// ciclo = 12/día, dentro del límite sin clave. Atribución exigida por
// la fuente: «Data by football-charts.com».
//
// Nota verificada en diciembre de 2026: el plan gratuito de API-Football
// solo cubre temporadas 2022-2024, no la actual, así que no sirve para
// la clasificación en curso y ya no se usa.
//
// Si Football Charts falla se cae a TheSportsDB (clave pública gratuita;
// solo equipos en cabeza), caché 1 h. Si ambas fallan, null y aviso:
// nunca datos inventados.

import { badgeForTeamName } from "./teams";

const SPORTSDB_API = "https://www.thesportsdb.com/api/v1/json/123";
const FOOTBALL_CHARTS_API = "https://api.football-charts.com/api/v1";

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
  /** Fuente que realmente sirvió estos datos (para la atribución). */
  source: string;
  /** true si la clasificación es la completa (Football Charts). */
  fullTable: boolean;
};

function seasonStartYear(now = new Date()): number {
  // La temporada española arranca en agosto.
  return now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
}
function seasonLabel(now = new Date()): string {
  const y = seasonStartYear(now);
  return `${y}/${y + 1}`;
}

const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};
const score = (v: unknown) => (v === null || v === undefined || v === "" ? null : num(v));

/* ---------------- TheSportsDB (sin clave personal) ---------------- */

// La API devuelve el escudo con sufijo /tiny (miniatura); sin él es el tamaño completo.
const badge = (v: unknown) => String(v ?? "").replace(/\/tiny$/, "");

async function fetchSportsDb(url: string): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function sportsDbMatches(raw: unknown): Match[] {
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

async function leagueFromSportsDb(id: string, name: string, shortName: string): Promise<LeagueData | null> {
  const season = `${seasonStartYear()}-${seasonStartYear() + 1}`;
  const [tableJson, nextJson, lastJson] = await Promise.all([
    fetchSportsDb(`${SPORTSDB_API}/lookuptable.php?l=${id}&s=${season}`),
    fetchSportsDb(`${SPORTSDB_API}/eventsnextleague.php?id=${id}`),
    fetchSportsDb(`${SPORTSDB_API}/eventspastleague.php?id=${id}`),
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
    season: seasonLabel(),
    table,
    next: sportsDbMatches(nextJson?.events).slice(0, 10),
    last: sportsDbMatches(lastJson?.events).slice(0, 10),
    source: "TheSportsDB",
    fullTable: false,
  };
}


/* ---------------- Football Charts (gratis, sin clave) ---------------- */

async function fetchFootballCharts(path: string): Promise<Record<string, unknown> | null> {
  try {
    const key = process.env.FOOTBALL_CHARTS_API_KEY;
    const res = await fetch(`${FOOTBALL_CHARTS_API}${path}`, {
      headers: key ? { "X-API-Key": key } : undefined,
      // 12 h de caché: 3 peticiones por liga y ciclo = 12/día,
      // dentro de las 25/día sin clave (200/día con clave gratuita).
      next: { revalidate: 43200 },
    });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function chartsScore(v: unknown): [number | null, number | null] {
  const m = String(v ?? "").match(/^(\d+)\s*[:\-]\s*(\d+)$/);
  return m ? [Number(m[1]), Number(m[2])] : [null, null];
}

async function leagueFromFootballCharts(
  league: string,
  name: string,
  shortName: string
): Promise<LeagueData | null> {
  const [tableJson, resultsJson, fixturesJson] = await Promise.all([
    fetchFootballCharts(`/leagues/${league}/table/`),
    fetchFootballCharts(`/leagues/${league}/results/`),
    fetchFootballCharts(`/leagues/${league}/fixtures/`),
  ]);
  const rawTable = tableJson?.table;
  if (!Array.isArray(rawTable) || rawTable.length === 0) return null;
  const table: Standing[] = rawTable
    .map((r) => {
      const row = r as Record<string, unknown>;
      const team = String(row.team ?? "");
      return {
        rank: num(row.position),
        team,
        played: num(row.played),
        won: num(row.won),
        drawn: num(row.drawn),
        lost: num(row.lost),
        goalsFor: num(row.goals_for),
        goalsAgainst: num(row.goals_against),
        goalDiff: num(row.goal_difference),
        points: num(row.points),
        form: String(row.last_5_form ?? ""),
        badge: badgeForTeamName(team) ?? "",
        updatedAt: String(row.updated_at ?? ""),
      };
    })
    .filter((r) => r.team);
  if (table.length === 0) return null;
  table.sort((a, b) => a.rank - b.rank);

  const rawResults = Array.isArray(resultsJson?.matches) ? resultsJson.matches : [];
  const last: Match[] = rawResults
    .map((item) => {
      const m = item as Record<string, unknown>;
      const [hs, as] = chartsScore(m.score);
      const home = String(m.homeTeam ?? "");
      const away = String(m.awayTeam ?? "");
      return {
        id: String(m.id ?? ""),
        date: String(m.kickoff_utc ?? m.date ?? ""),
        home,
        away,
        homeBadge: badgeForTeamName(home) ?? "",
        awayBadge: badgeForTeamName(away) ?? "",
        homeScore: hs,
        awayScore: as,
        round: "",
      };
    })
    .filter((m) => m.home && m.away)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 10);

  const rawFixtures = Array.isArray(fixturesJson?.matches) ? fixturesJson.matches : [];
  const next: Match[] = rawFixtures
    .map((item) => {
      const m = item as Record<string, unknown>;
      const home = String(m.home_team ?? "");
      const away = String(m.away_team ?? "");
      const date = String(m.match_date ?? "");
      const time = String(m.time ?? "");
      return {
        id: String(m.slug ?? `${date}-${home}-${away}`),
        date: time ? `${date}T${time}:00Z` : date,
        home,
        away,
        homeBadge: badgeForTeamName(home) ?? "",
        awayBadge: badgeForTeamName(away) ?? "",
        homeScore: null,
        awayScore: null,
        round: "",
      };
    })
    .filter((m) => m.home && m.away)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 10);

  return {
    id: league,
    name,
    shortName,
    season: seasonLabel(),
    table,
    next,
    last,
    source: "football-charts.com",
    fullTable: true,
  };
}

/* ---------------- Entrada pública ---------------- */

export async function getLeagues(): Promise<{ primera: LeagueData | null; segunda: LeagueData | null }> {
  const load = async (
    chartsLeague: string,
    sportsDbId: string,
    name: string,
    shortName: string
  ): Promise<LeagueData | null> => {
    const fromCharts = await leagueFromFootballCharts(chartsLeague, name, shortName);
    if (fromCharts) return fromCharts;
    return leagueFromSportsDb(sportsDbId, name, shortName);
  };
  const [primera, segunda] = await Promise.all([
    load("spain1", "4335", "Primera División", "Primera"),
    load("spain2", "4400", "Segunda División", "Segunda"),
  ]);
  return { primera, segunda };
}

export function monogram(team: string): string {
  const words = team.replace(/^(FC|CF|CD|UD|SD|RCD|CA|AD|RC)\s+/i, "").split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
