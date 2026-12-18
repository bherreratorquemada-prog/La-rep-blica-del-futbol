// Lógica común de Quiniela, Ranking de Ciudadanos y Predicciones.
// Solo datos reales de partidos (lib/football.ts): nunca resultados inventados.
// Los puntos son de juego, sin valor monetario ni canje posible.

export type Signo = "1" | "X" | "2";

export type EstadisticaEquipo = {
  posicion: number;
  puntos: number;
  /** Forma reciente de la fuente (p. ej. "VVEDE" o similar), tal cual. */
  forma: string;
};

export type PartidoJuego = {
  /** Clave estable por equipos: la fuente cambia el id entre fixture y resultado. */
  clave: string;
  liga: string;
  fecha: string; // ISO
  local: string;
  visitante: string;
  escudoLocal: string;
  escudoVisitante: string;
  /** Estadísticas reales de la clasificación (ventaja Ciudadano de Oro). */
  statsLocal?: EstadisticaEquipo;
  statsVisitante?: EstadisticaEquipo;
};

export type ResultadoJuego = {
  clave: string;
  local: string;
  visitante: string;
  golesLocal: number;
  golesVisitante: number;
};

/** Valores publicados en /ranking. Cambiarlos aquí los cambia en toda la web. */
export const PUNTOS = {
  voto: 5,
  comentario: 10,
  quinielaGuardada: 15,
  aciertoQuiniela: 30,
  prediccion: 10,
  aciertoPrediccion: 50,
} as const;

/** Puntos de clasificación de la quiniela por acierto 1X2. */
export const PUNTOS_POR_ACIERTO_QUINIELA = 3;

/** Saldo inicial de puntos virtuales para Predicciones. */
export const SALDO_INICIAL_PREDICCIONES = 1000;

export const NIVELES = [
  { nombre: "Ciudadano", minimo: 0 },
  { nombre: "Diputado", minimo: 200 },
  { nombre: "Ministro", minimo: 750 },
  { nombre: "Presidente", minimo: 2000 },
] as const;

export function nivelDe(puntos: number): string {
  let nivel: string = NIVELES[0].nombre;
  for (const n of NIVELES) if (puntos >= n.minimo) nivel = n.nombre;
  return nivel;
}

const normalizar = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export function clavePartido(local: string, visitante: string): string {
  return `${normalizar(local)}|${normalizar(visitante)}`;
}

export function signoDeResultado(golesLocal: number, golesVisitante: number): Signo {
  if (golesLocal > golesVisitante) return "1";
  if (golesLocal < golesVisitante) return "2";
  return "X";
}

/** Semana ISO del primer partido: identifica la jornada de la quiniela. */
export function jornadaKeyDe(partidos: PartidoJuego[]): string {
  if (partidos.length === 0) return "sin-jornada";
  const fechas = partidos.map((p) => new Date(p.fecha)).filter((d) => !Number.isNaN(d.getTime()));
  if (fechas.length === 0) return "sin-jornada";
  const primera = new Date(Math.min(...fechas.map((d) => d.getTime())));
  // Semana ISO 8601 (lunes a domingo).
  const d = new Date(Date.UTC(primera.getUTCFullYear(), primera.getUTCMonth(), primera.getUTCDate()));
  const dia = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dia);
  const inicioAno = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const semana = Math.ceil(((d.getTime() - inicioAno.getTime()) / 86400000 + 1) / 7);
  return `jornada-${d.getUTCFullYear()}-W${String(semana).padStart(2, "0")}`;
}

export type Picks = Record<string, Signo>;

/** Aciertos de una quiniela contra resultados reales ya jugados. */
export function aciertosQuiniela(
  picks: Picks,
  resultados: ResultadoJuego[]
): { aciertos: number; resueltos: number; puntos: number } {
  const porClave = new Map(resultados.map((r) => [r.clave, r]));
  let aciertos = 0;
  let resueltos = 0;
  for (const [clave, signo] of Object.entries(picks)) {
    const r = porClave.get(clave);
    if (!r) continue;
    resueltos++;
    if (signoDeResultado(r.golesLocal, r.golesVisitante) === signo) aciertos++;
  }
  return { aciertos, resueltos, puntos: aciertos * PUNTOS_POR_ACIERTO_QUINIELA };
}

export type PreguntaPrediccion = {
  clave: string; // pregunta_key
  partido: PartidoJuego;
  tipo: "ganador" | "goles" | "ambos" | "goles3";
  /** Pregunta exclusiva Ciudadano de Oro: acierto = triple de lo apostado. */
  premium?: boolean;
  texto: string;
  opciones: { id: string; etiqueta: string }[];
};

/**
 * Preguntas generadas desde partidos reales próximos. Solo incluye tipos
 * resolubles con los resultados reales de la fuente: ganador (1X2) y
 * «¿más de 2 goles?» (sí/no según el marcador final).
 */
export function preguntasDe(partidos: PartidoJuego[]): PreguntaPrediccion[] {
  return partidos.flatMap((p) => [
    {
      clave: `ganador|${p.clave}`,
      partido: p,
      tipo: "ganador" as const,
      texto: `¿Quién gana el ${p.local} – ${p.visitante}?`,
      opciones: [
        { id: "1", etiqueta: p.local },
        { id: "X", etiqueta: "Empate" },
        { id: "2", etiqueta: p.visitante },
      ],
    },
    {
      clave: `goles|${p.clave}`,
      partido: p,
      tipo: "goles" as const,
      texto: `¿Habrá más de 2 goles en el ${p.local} – ${p.visitante}?`,
      opciones: [
        { id: "si", etiqueta: "Sí, más de 2" },
        { id: "no", etiqueta: "No, 2 o menos" },
      ],
    },
  ]);
}

/** Resuelve una predicción contra el resultado real; null si aún no se jugó. */
export function resolverPrediccion(
  pregunta: PreguntaPrediccion,
  eleccion: string,
  resultados: ResultadoJuego[]
): boolean | null {
  const r = resultados.find((x) => x.clave === pregunta.partido.clave);
  if (!r) return null;
  if (pregunta.tipo === "ganador") {
    return signoDeResultado(r.golesLocal, r.golesVisitante) === eleccion;
  }
  if (pregunta.tipo === "ambos") {
    const ambos = r.golesLocal > 0 && r.golesVisitante > 0;
    return eleccion === "si" ? ambos : !ambos;
  }
  const umbral = pregunta.tipo === "goles3" ? 3 : 2;
  const mas = r.golesLocal + r.golesVisitante > umbral;
  return eleccion === "si" ? mas : !mas;
}

/**
 * Preguntas exclusivas de Ciudadano de Oro, resolubles con el marcador real:
 * «¿marcarán ambos equipos?» y «¿habrá más de 3 goles?». Premio mayor:
 * si aciertas recibes el TRIPLE de lo apostado (ver Predicciones).
 */
export function preguntasPremiumDe(partidos: PartidoJuego[]): PreguntaPrediccion[] {
  return partidos.flatMap((p) => [
    {
      clave: `oro-ambos|${p.clave}`,
      partido: p,
      tipo: "ambos" as const,
      premium: true,
      texto: `¿Marcarán ambos equipos en el ${p.local} – ${p.visitante}?`,
      opciones: [
        { id: "si", etiqueta: "Sí, marcan los dos" },
        { id: "no", etiqueta: "No, uno se queda a cero" },
      ],
    },
    {
      clave: `oro-goles3|${p.clave}`,
      partido: p,
      tipo: "goles3" as const,
      premium: true,
      texto: `¿Habrá más de 3 goles en el ${p.local} – ${p.visitante}?`,
      opciones: [
        { id: "si", etiqueta: "Sí, fiesta de goles" },
        { id: "no", etiqueta: "No, partido cerrado" },
      ],
    },
  ]);
}
