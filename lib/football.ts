// Datos reales de Primera y Segunda División.
//
// Fuente principal si hay clave propia: API-Football (api-sports.io), plan
// gratuito de 100 peticiones/día, con clasificación COMPLETA y partidos.
// Se activa poniendo API_FOOTBALL_KEY en el entorno (nunca en el repo).
// Caché larga (6 h): 3 peticiones por liga y ciclo = 24/día como máximo.
//
// Sin clave, o si API-Football falla, se usa TheSportsDB (clave pública
// gratuita de la propia API; solo devuelve los equipos en cabeza), caché 1 h.
// Si ambas fallan se devuelve null y la página muestra un aviso:
// nunca datos inventados.

const SPORTSDB_API = "https://www.thesportsdb.com/api/v1/json/123";
const API_FOOTBALL = "https://v3.football.api-sports.io";
// Ids de API-Football: LaLiga = 140, Segunda División = 141 (configurables).
const API_FOOTBALL_LEAGUES = {
  primera: process.env.API_FOOTBALL_LEAGUE_PRIMERA ?? "140",
  segunda: process.env.API_FOOTBALL_LEAGUE_SEGUNDA ?? "141",
};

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
  /** true si la clasificación es la completa (API-Football). */
  fullTable: boolean;
};

function seasonStartYear(now = new Date()): number {
  // La temporada española arranca en agosto; API-Football usa el año de inicio.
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

/* ---------------- API-Football (clave propia, plan gratuito) ---------------- */

async function fetchApiFootball(path: string, key: string): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(`${API_FOOTBALL}${path}`, {
      headers: { "x-apisports-key": key },
      // 6 h de caché: con 3 peticiones por liga y ciclo son ≤24/día,
      // muy por debajo de las 100/día del plan gratuito.
      next: { revalidate: 21600 },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as Record<string, unknown>;
    // API-Football devuelve errores (clave inválida, límite) en `errors`.
    const errors = json.errors;
    if (errors && typeof errors === "object" && Object.keys(errors as object).length > 0) return null;
    return json;
  } catch {
    return null;
  }
}

function apiFootballMatches(raw: unknown): Match[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      const f = item as Record<string, unknown>;
      const fixture = (f.fixture ?? {}) as Record<string, unknown>;
      const league = (f.league ?? {}) as Record<string, unknown>;
      const teams = (f.teams ?? {}) as Record<string, Record<string, unknown>>;
      const goals = (f.goals ?? {}) as Record<string, unknown>;
      const round = String(league.round ?? "").replace(/^Regular Season - /i, "");
      return {
        id: String(fixture.id ?? ""),
        date: String(fixture.date ?? ""),
        home: String(teams.home?.name ?? ""),
        away: String(teams.away?.name ?? ""),
        homeBadge: String(teams.home?.logo ?? ""),
        awayBadge: String(teams.away?.logo ?? ""),
        homeScore: score(goals.home),
        awayScore: score(goals.away),
        round,
      };
    })
    .filter((m) => m.home && m.away);
}

async function leagueFromApiFootball(
  leagueId: string,
  name: string,
  shortName: string,
  key: string
): Promise<LeagueData | null> {
  const season = seasonStartYear();
  const [standingsJson, nextJson, lastJson] = await Promise.all([
    fetchApiFootball(`/standings?league=${leagueId}&season=${season}`, key),
    fetchApiFootball(`/fixtures?league=${leagueId}&season=${season}&next=10`, key),
    fetchApiFootball(`/fixtures?league=${leagueId}&season=${season}&last=10`, key),
  ]);
  const response = standingsJson?.response;
  if (!Array.isArray(response) || response.length === 0) return null;
  const leagueObj = ((response[0] as Record<string, unknown>)?.league ?? {}) as Record<string, unknown>;
  const groups = leagueObj.standings;
  if (!Array.isArray(groups) || !Array.isArray(groups[0]) || groups[0].length === 0) return null;
  const table: Standing[] = (groups[0] as unknown[]).map((r) => {
    const row = r as Record<string, unknown>;
    const team = (row.team ?? {}) as Record<string, unknown>;
    const all = (row.all ?? {}) as Record<string, unknown>;
    const goals = (all.goals ?? {}) as Record<string, unknown>;
    return {
      rank: num(row.rank),
      team: String(team.name ?? ""),
      played: num(all.played),
      won: num(all.win),
      drawn: num(all.draw),
      lost: num(all.lose),
      goalsFor: num(goals.for),
      goalsAgainst: num(goals.against),
      goalDiff: num(row.goalsDiff),
      points: num(row.points),
      form: String(row.form ?? ""),
      badge: String(team.logo ?? ""),
      updatedAt: String(row.update ?? ""),
    };
  }).filter((r) => r.team);
  if (table.length === 0) return null;
  table.sort((a, b) => a.rank - b.rank);
  return {
    id: leagueId,
    name,
    shortName,
    season: seasonLabel(),
    table,
    next: apiFootballMatches(nextJson?.response).slice(0, 10),
    last: apiFootballMatches(lastJson?.response).slice(0, 10),
    source: "API-Football",
    fullTable: true,
  };
}

/* ---------------- Entrada pública ---------------- */

export async function getLeagues(): Promise<{ primera: LeagueData | null; segunda: LeagueData | null }> {
  const key = process.env.API_FOOTBALL_KEY;
  const load = async (
    apiFootballId: string,
    sportsDbId: string,
    name: string,
    shortName: string
  ): Promise<LeagueData | null> => {
    if (key) {
      const fromApi = await leagueFromApiFootball(apiFootballId, name, shortName, key);
      if (fromApi) return fromApi;
      // Clave inválida, límite alcanzado o fallo: se cae a TheSportsDB.
    }
    return leagueFromSportsDb(sportsDbId, name, shortName);
  };
  const [primera, segunda] = await Promise.all([
    load(API_FOOTBALL_LEAGUES.primera, "4335", "Primera División", "Primera"),
    load(API_FOOTBALL_LEAGUES.segunda, "4400", "Segunda División", "Segunda"),
  ]);
  return { primera, segunda };
}

export function monogram(team: string): string {
  const words = team.replace(/^(FC|CF|CD|UD|SD|RCD|CA|AD|RC)\s+/i, "").split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
