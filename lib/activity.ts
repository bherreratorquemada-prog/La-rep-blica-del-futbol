"use client";
// Actividad y perfil del usuario, guardados solo en su navegador
// (localStorage). Sin cuentas ni contraseñas: nada de esto sale del dispositivo.

export type Profile = { alias: string; equipo: string };
export type Activity = {
  votos: string[]; // ids de votaciones en las que ha votado
  quiz: { partidas: number; mejor: number; totalPreguntas: number; aciertos: number };
  articulos: string[]; // slugs leídos
  juegos: number; // partidas de Laboratorio (penaltis, adivina el equipo)
};

const PROFILE_KEY = "lrf-perfil";
const ACTIVITY_KEY = "lrf-actividad";

const emptyActivity: Activity = {
  votos: [],
  quiz: { partidas: 0, mejor: 0, totalPreguntas: 0, aciertos: 0 },
  articulos: [],
  juegos: 0,
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? { ...fallback, ...(JSON.parse(raw) as T) } : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event("lrf:actividad"));
  } catch {
    // Almacenamiento no disponible: el sitio sigue funcionando sin perfil.
  }
}

export function getProfile(): Profile {
  return read<Profile>(PROFILE_KEY, { alias: "", equipo: "" });
}

export function saveProfile(profile: Profile) {
  write(PROFILE_KEY, profile);
}

export function getActivity(): Activity {
  const a = read<Activity>(ACTIVITY_KEY, emptyActivity);
  return { ...emptyActivity, ...a, quiz: { ...emptyActivity.quiz, ...a.quiz } };
}

export function recordVote(pollId: string) {
  const a = getActivity();
  if (!a.votos.includes(pollId)) write(ACTIVITY_KEY, { ...a, votos: [...a.votos, pollId] });
}

export function recordQuiz(score: number, total: number) {
  const a = getActivity();
  write(ACTIVITY_KEY, {
    ...a,
    quiz: {
      partidas: a.quiz.partidas + 1,
      mejor: Math.max(a.quiz.mejor, score),
      totalPreguntas: total,
      aciertos: a.quiz.aciertos + score,
    },
  });
}

export function recordArticle(slug: string) {
  const a = getActivity();
  if (!a.articulos.includes(slug)) write(ACTIVITY_KEY, { ...a, articulos: [...a.articulos, slug] });
}

export function recordGame() {
  const a = getActivity();
  write(ACTIVITY_KEY, { ...a, juegos: a.juegos + 1 });
}

export function clearLocalData() {
  try {
    window.localStorage.removeItem(PROFILE_KEY);
    window.localStorage.removeItem(ACTIVITY_KEY);
    window.dispatchEvent(new Event("lrf:actividad"));
  } catch {
    // Sin almacenamiento disponible no hay nada que borrar.
  }
}

export type Badge = { id: string; name: string; desc: string; earned: boolean };

export function badges(profile: Profile, a: Activity, premium = false): Badge[] {
  return [
    { id: "ciudadano", name: "Ciudadano de la República", desc: "Completa tu alias y tu equipo favorito.", earned: Boolean(profile.alias && profile.equipo) },
    { id: "primer-voto", name: "Primera voz", desc: "Emite tu primer voto en la República.", earned: a.votos.length >= 1 },
    { id: "parlamentario", name: "Parlamentario", desc: "Vota en al menos tres votaciones distintas.", earned: a.votos.length >= 3 },
    { id: "hincha", name: "Hincha fiel", desc: "Defiende a tu afición en la Guerra de Aficiones.", earned: a.votos.includes("aficiones") },
    { id: "sabio", name: "Sabio del Fútbol", desc: "Consigue el pleno en la trivia del Laboratorio.", earned: a.quiz.totalPreguntas > 0 && a.quiz.mejor >= a.quiz.totalPreguntas },
    { id: "constancia", name: "Constancia", desc: "Completa tres partidas de trivia.", earned: a.quiz.partidas >= 3 },
    { id: "jugador", name: "Jugador de la República", desc: "Juega a penaltis o a adivina el equipo en el Laboratorio.", earned: a.juegos >= 1 },
    { id: "lector", name: "Lector de la República", desc: "Lee tu primer artículo de la redacción.", earned: a.articulos.length >= 1 },
    { id: "bibliofilo", name: "Bibliofilo futbolero", desc: "Lee cinco artículos de la redacción.", earned: a.articulos.length >= 5 },
    // Insignias exclusivas Ciudadano de Oro: solo con suscripción activa.
    { id: "oro", name: "Ciudadano de Oro", desc: "Exclusiva premium: suscripción Ciudadano de Oro activa.", earned: premium },
    { id: "camara-alta", name: "Cámara Alta", desc: "Exclusiva premium: acceso a los análisis de la Cámara Alta.", earned: premium },
    { id: "liga-oro", name: "Liga de Oro", desc: "Exclusiva premium: compite en la liga privada de Ciudadanos de Oro.", earned: premium },
  ];
}
