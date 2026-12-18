// Equipos de Primera y Segunda División, temporada 2026/27.
// Composición verificada en diciembre de 2026. Se actualiza cada temporada.
// Los monogramas son propios: no usamos escudos oficiales de los clubes.

export type Team = { id: string; name: string; division: "Primera" | "Segunda" };

const primera = [
  "Deportivo Alavés", "Athletic Club", "Atlético de Madrid", "FC Barcelona",
  "Celta de Vigo", "Deportivo de La Coruña", "Elche CF", "RCD Espanyol",
  "Getafe CF", "Levante UD", "Málaga CF", "CA Osasuna",
  "Racing de Santander", "Rayo Vallecano", "Real Betis", "Real Madrid",
  "Real Sociedad", "Sevilla FC", "Valencia CF", "Villarreal CF",
];

const segunda = [
  "Albacete Balompié", "UD Almería", "FC Andorra", "Burgos CF",
  "Cádiz CF", "CD Castellón", "RC Celta Fortuna", "AD Ceuta",
  "Córdoba CF", "SD Eibar", "CD Eldense", "Girona FC",
  "Granada CF", "UD Las Palmas", "CD Leganés", "RCD Mallorca",
  "Real Oviedo", "Real Sociedad B", "CE Sabadell", "Sporting de Gijón",
  "CD Tenerife", "Real Valladolid",
];

export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const teams: Team[] = [
  ...primera.map((name) => ({ id: slugify(name), name, division: "Primera" as const })),
  ...segunda.map((name) => ({ id: slugify(name), name, division: "Segunda" as const })),
];

export function teamById(id: string): Team | undefined {
  return teams.find((t) => t.id === id);
}
