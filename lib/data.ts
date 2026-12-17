// Datos ficticios de demostración (Bolsa, ranking, multiverso, quiz).
// Las votaciones reales viven en lib/polls.ts y los datos de liga en lib/football.ts.
export const DEMO = "Datos de demostración";

export const fanRanking = [
  { team: "Afición del Norte", points: 9840, trend: "+2" },
  { team: "Afición Capitalina", points: 9615, trend: "-1" },
  { team: "Afición Mediterránea", points: 9204, trend: "+1" },
  { team: "Afición del Sur", points: 8870, trend: "=" },
  { team: "Afición Insular", points: 8432, trend: "+3" },
];

export const market = [
  { player: "Delantero Estrella (ficticio)", club: "Equipo Demo A", price: 184.2, change: +6.4 },
  { player: "Mediocentro Cerebro (ficticio)", club: "Equipo Demo B", price: 152.7, change: +2.1 },
  { player: "Extremo Relámpago (ficticio)", club: "Equipo Demo C", price: 131.9, change: -3.8 },
  { player: "Central Muro (ficticio)", club: "Equipo Demo D", price: 98.4, change: +1.2 },
  { player: "Portero Milagro (ficticio)", club: "Equipo Demo E", price: 87.6, change: -0.9 },
];

export const multiverse = [
  { title: "¿Y si el gol anulado hubiera valido?", body: "La IA reescribe la temporada: un punto cambia, un entrenador cae y otro equipo levanta el título.", tag: "Escenario IA · Demo" },
  { title: "El fichaje que nunca fue", body: "Simulamos la liga si la estrella hubiera firmado por el rival. Spoiler: arde la tabla.", tag: "Escenario IA · Demo" },
  { title: "Segunda sin playoff", body: "Ascenso directo para cuatro: así quedaría la clasificación alternativa.", tag: "Escenario IA · Demo" },
];

export const quiz = [
  { q: "¿Cuántos jugadores de cada equipo hay en el campo al inicio?", options: ["10", "11", "12"], answer: 1 },
  { q: "¿Cuánto dura un partido reglamentario sin prórroga?", options: ["80 minutos", "90 minutos", "100 minutos"], answer: 1 },
  { q: "¿Desde qué distancia se lanza un penalti?", options: ["9 metros", "11 metros", "13 metros"], answer: 1 },
  { q: "¿Qué tarjeta expulsa directamente a un jugador?", options: ["Amarilla", "Azul", "Roja"], answer: 2 },
];
