// Equipos de Primera y Segunda División, temporada 2026/27.
// Composición verificada en diciembre de 2026. Se actualiza cada temporada.
// Escudos servidos por TheSportsDB (r2.thesportsdb.com); no se copian al
// repositorio. El código es el identificador del archivo de escudo en la
// fuente, comprobado equipo a equipo en diciembre de 2026.

export type Team = { id: string; name: string; division: "Primera" | "Segunda"; badge: string };

const badgeUrl = (code: string) => `https://r2.thesportsdb.com/images/media/team/badge/${code}.png`;

const primera = [
  { name: "Deportivo Alavés", badge: "mfn99h1734673842" }, { name: "Athletic Club", badge: "68w7fe1639408210" },
  { name: "Atlético de Madrid", badge: "0ulh3q1719984315" }, { name: "FC Barcelona", badge: "wq9sir1639406443" },
  { name: "Celta de Vigo", badge: "xfjtku1690436219" }, { name: "Deportivo de La Coruña", badge: "e0d1cf1783013166" },
  { name: "Elche CF", badge: "e4vaw51655594332" }, { name: "RCD Espanyol", badge: "867nzz1681703222" },
  { name: "Getafe CF", badge: "eyh2891655594452" }, { name: "Levante UD", badge: "xwtxsx1473503739" },
  { name: "Málaga CF", badge: "upqyvr1473502952" }, { name: "CA Osasuna", badge: "rvspvt1473502960" },
  { name: "Racing de Santander", badge: "97kkiq1536575158" }, { name: "Rayo Vallecano", badge: "nzhu941655595465" },
  { name: "Real Betis", badge: "2oqulv1663245386" }, { name: "Real Madrid", badge: "vwvwrw1473502969" },
  { name: "Real Sociedad", badge: "vptvpr1473502986" }, { name: "Sevilla FC", badge: "vpsqqx1473502977" },
  { name: "Valencia CF", badge: "dm8l6o1655594864" }, { name: "Villarreal CF", badge: "vrypqy1473503073" },
];

const segunda = [
  { name: "Albacete Balompié", badge: "17oqja1616436316" }, { name: "UD Almería", badge: "yswsww1473503818" },
  { name: "FC Andorra", badge: "newuj01794971868" }, { name: "Burgos CF", badge: "79h3ul1708150894" },
  { name: "Cádiz CF", badge: "e2phzp1639408503" }, { name: "CD Castellón", badge: "ywibjw1733456820" },
  { name: "RC Celta Fortuna", badge: "t22qex1690436192" }, { name: "AD Ceuta", badge: "ja7sl51677475273" },
  { name: "Córdoba CF", badge: "ttyyvy1473503827" }, { name: "SD Eibar", badge: "hccive1680933599" },
  { name: "CD Eldense", badge: "asdjgc1733549950" }, { name: "Girona FC", badge: "kfu7zu1659897499" },
  { name: "Granada CF", badge: "f9iss11677472689" }, { name: "UD Las Palmas", badge: "mmhyb11616443601" },
  { name: "CD Leganés", badge: "tm0adr1616443898" }, { name: "RCD Mallorca", badge: "ssptsx1473503730" },
  { name: "Real Oviedo", badge: "yuwqus1447590681" }, { name: "Real Sociedad B", badge: "hliq4n1579632023" },
  { name: "CE Sabadell", badge: "21mapu1690094066" }, { name: "Sporting de Gijón", badge: "xxrtqx1473503054" },
  { name: "CD Tenerife", badge: "utuqys1420503958" }, { name: "Real Valladolid", badge: "bnhu8b1719983736" },
];

export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const teams: Team[] = [
  ...primera.map((t) => ({ id: slugify(t.name), name: t.name, division: "Primera" as const, badge: badgeUrl(t.badge) })),
  ...segunda.map((t) => ({ id: slugify(t.name), name: t.name, division: "Segunda" as const, badge: badgeUrl(t.badge) })),
];

export function teamById(id: string): Team | undefined {
  return teams.find((t) => t.id === id);
}

// Busca el escudo por el nombre que devuelve TheSportsDB en clasificación y
// partidos (p. ej. «Barcelona», «Atlético Madrid», «Castellón»), comparando
// sin acentos ni prefijos/sufijos de club.
const norm = (s: string) =>
  slugify(s)
    .replace(/^(fc|cf|cd|ud|sd|rcd|ca|ad|rc|ce)-/, "")
    .replace(/-(fc|cf|cd|ud|sd|rcd|ca|ad|rc|ce)$/, "")
    .replace(/-de-/g, "-");

export function badgeForTeamName(name: string): string | undefined {
  const aliases: Record<string, string> = {
    "atl-madrid": "atletico-madrid",
    betis: "real-betis",
    "ath-bilbao": "athletic-club",
    "dep-a-coruna": "deportivo-la-coruna",
    gijon: "sporting-gijon",
    "celta-vigo-b": "celta-fortuna",
    alaves: "deportivo-alaves",
    valladolid: "real-valladolid",
    oviedo: "real-oviedo",
    albacete: "albacete-balompie",
  };
  const n = aliases[norm(name)] ?? norm(name);
  return teams.find((t) => norm(t.name) === n)?.badge;
}
