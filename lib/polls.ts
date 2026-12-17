// Definiciones de votaciones reales (Parlamento y Tribunal Supremo).
// Los recuentos NO viven aquí: se guardan vía /api/votos y empiezan en cero.
export type PollOption = { id: string; label: string };
export type Poll = { id: string; question: string; options: PollOption[] };

export const featuredPoll: Poll = {
  id: "poll-derbi",
  question: "¿Quién manda esta temporada en Primera?",
  options: [
    { id: "a", label: "El líder actual" },
    { id: "b", label: "El perseguidor" },
    { id: "c", label: "La sorpresa del año" },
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

export const allPolls: Poll[] = [featuredPoll, ...polls.slice(1), tribunalCase, ...tribunalCases];

export function findPoll(id: unknown): Poll | undefined {
  return typeof id === "string" ? allPolls.find((p) => p.id === id) : undefined;
}
