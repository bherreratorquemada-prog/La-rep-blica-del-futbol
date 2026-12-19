// Definiciones de votaciones reales (Parlamento, Tribunal Supremo,
// Multiverso y Guerra de Aficiones).
// Los recuentos NO viven aquí: se guardan vía /api/votos y empiezan en cero.
import { teams } from "./teams";

export type PollOption = { id: string; label: string };
export type Poll = { id: string; question: string; options: PollOption[]; premium?: boolean };

// Votación destacada: el debate del día, con bandos claros.
// Coincide con la pieza de TikTok «¿Fuera el VAR?» del 19 dic 2026.
export const featuredPoll: Poll = {
  id: "poll-fuera-var",
  question: "¿Fuera el VAR del fútbol español?",
  options: [
    { id: "fuera", label: "Fuera: nos está robando el fútbol" },
    { id: "se-queda", label: "Se queda: sin VAR hay más robos" },
  ],
};

export const polls: Poll[] = [
  featuredPoll,
  {
    id: "poll-var",
    question: "¿El VAR debería escucharse en directo en el estadio?",
    options: [
      { id: "si", label: "Sí, transparencia total" },
      { id: "no", label: "No, se pierde la magia" },
    ],
  },
  {
    id: "poll-segunda",
    question: "¿Cuántos equipos deberían ascender de Segunda?",
    options: [
      { id: "tres", label: "Tres, como ahora" },
      { id: "cuatro", label: "Cuatro, más emoción" },
    ],
  },
];

export const tribunalCase: Poll & { title: string; body: string } = {
  id: "tribunal-penalti",
  question: "¿Culpable o inocente?",
  title: "Polémica de la semana: el penalti que dividió al país",
  body: "Una mano en el área, tres minutos de revisión y dos aficiones convencidas de tener razón. El Tribunal Supremo de la República dicta sentencia con vuestros votos reales.",
  options: [
    { id: "culpable", label: "Culpable" },
    { id: "inocente", label: "Inocente" },
  ],
};

export const tribunalCases: (Poll & { charge: string })[] = [
  {
    id: "tribunal-fichaje",
    question: "¿Culpable o inocente?",
    charge: "Acusado de pasearse por el campo durante media temporada.",
    options: tribunalCase.options,
  },
  {
    id: "tribunal-autobus",
    question: "¿Culpable o inocente?",
    charge: "Acusado de defender con once y aburrir a todo un país.",
    options: tribunalCase.options,
  },
  {
    id: "tribunal-celebracion",
    question: "¿Culpable o inocente?",
    charge: "Acusada de encender a la grada rival en el minuto 93.",
    options: tribunalCase.options,
  },
];
// Títulos de los casos secundarios (para la tarjeta del Tribunal).
export const tribunalCaseTitles: Record<string, string> = {
  "tribunal-fichaje": "El fichaje millonario que no rindió",
  "tribunal-autobus": "El entrenador del autobús",
  "tribunal-celebracion": "La celebración provocadora",
};

// Multiverso: cada escenario se decide con votos reales de los lectores.
export const multiversePolls: (Poll & { title: string; body: string; tag: string })[] = [
  {
    id: "multiverso-gol-anulado",
    title: "¿Y si el gol anulado hubiera valido?",
    body: "Un fuera de juego milimétrico, un gol que sube al marcador en la realidad paralela y una temporada que se reescribe entera: cambian los puntos, cae un entrenador y otro equipo levanta el título. En este universo tú decides el desenlace.",
    tag: "Escenario · El gol que no fue",
    question: "¿Quién se lleva la liga en este universo?",
    options: [
      { id: "lider", label: "El líder, pese a todo" },
      { id: "perseguidor", label: "El perseguidor, en la última jornada" },
      { id: "sorpresa", label: "La sorpresa que nadie vio venir" },
    ],
  },
  {
    id: "multiverso-fichaje",
    title: "El fichaje que nunca fue",
    body: "La estrella firma por el eterno rival. Cambian los derbis, se parte la grada y el mercado entero se mueve detrás de esa decisión. ¿Cómo acaba la temporada en la liga que nunca existió?",
    tag: "Escenario · Mercado paralelo",
    question: "¿El fichaje cambia el campeón?",
    options: [
      { id: "si", label: "Sí, lo cambia todo" },
      { id: "no", label: "No, el campeón repite" },
      { id: "fracaso", label: "Fracasa y vuelve en enero" },
    ],
  },
  {
    id: "multiverso-segunda",
    title: "Segunda sin playoff",
    body: "Cuatro ascensos directos y nada de promoción: cada punto de abril vale como una final y el sexto clasificado se queda sin red. La Segunda División más cruel y más emocionante a la vez.",
    tag: "Escenario · Ascenso directo",
    question: "¿Sería mejor Segunda sin playoff?",
    options: [
      { id: "si", label: "Sí, que suban los cuatro mejores" },
      { id: "no", label: "No, el playoff es sagrado" },
    ],
  },
  {
    id: "multiverso-var",
    title: "La liga sin VAR",
    body: "Desaparece la sala de revisión: vuelve el error humano, la protesta en el área y el gol fantasma. Una temporada entera jugada a la antigua, con el árbitro y su linier como única ley.",
    tag: "Escenario · Fútbol de antes",
    question: "¿Quién gana más sin VAR?",
    options: [
      { id: "grandes", label: "Los grandes, como siempre" },
      { id: "modestos", label: "Los modestos, por fin" },
      { id: "nadie", label: "Nadie: gana el caos" },
    ],
  },
];

// Guerra de Aficiones: un voto por lector para la afición que defiende.
// El ranking se ordena por votos reales, desde cero.
export const fanPoll: Poll = {
  id: "aficiones",
  question: "¿Qué afición defiendes?",
  options: teams.map((t) => ({ id: t.id, label: t.name })),
};

// Votación exclusiva de Ciudadanos de Oro: todo el mundo ve el resultado
// real en portada, pero solo quien tiene suscripción activa puede votar
// (comprobado en servidor en /api/votos). Empieza en cero, como las demás.
export const premiumPoll: Poll = {
  id: "oro-gran-decision",
  premium: true,
  question: "Ciudadanos de Oro: ¿qué debería cambiar primero en el fútbol español?",
  options: [
    { id: "arbitraje", label: "Arbitraje transparente: audios del VAR en directo" },
    { id: "calendario", label: "Calendario con menos partidos y más descanso" },
    { id: "cantera", label: "Más cantera: mínimo de canteranos en cada once" },
    { id: "precios", label: "Entradas a precios populares en todos los estadios" },
  ],
};

export const allPolls: Poll[] = [
  featuredPoll, ...polls.slice(1), tribunalCase, ...tribunalCases,
  ...multiversePolls, fanPoll, premiumPoll,
];

export function findPoll(id: unknown): Poll | undefined {
  return typeof id === "string" ? allPolls.find((p) => p.id === id) : undefined;
}
