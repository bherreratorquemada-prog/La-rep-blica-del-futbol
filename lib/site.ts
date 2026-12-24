export const site = {
  name: "LA REPÚBLICA DEL FÚTBOL",
  shortName: "La República",
  slogan: "EL FÚTBOL PERTENECE A QUIENES LO SIENTEN",
  description:
    "La República del Fútbol: la plataforma de la afición al fútbol español. Votaciones, quiniela, polémicas, guerra de aficiones y ranking. Primera y Segunda División.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://la-rep-blica-del-futbol.vercel.app",
  adsenseClientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID ?? "",
  gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "",
};

export const nav = [
  { href: "/", label: "Inicio" },
  { href: "/parlamento", label: "Parlamento" },
  { href: "/quiniela", label: "Quiniela" },
  { href: "/predicciones", label: "Predicciones" },
  { href: "/ranking", label: "Ranking" },
  { href: "/tribunal-supremo", label: "Tribunal Supremo" },
  { href: "/multiverso", label: "Multiverso" },
  { href: "/bolsa-del-futbol", label: "Bolsa del Fútbol" },
  { href: "/guerra-de-aficiones", label: "Guerra de Aficiones" },
  { href: "/laboratorio", label: "Laboratorio" },
  { href: "/resultados", label: "Resultados" },
  { href: "/calendario", label: "Calendario" },
  { href: "/tarjeta", label: "Tarjeta de ciudadano" },
  { href: "/articulos", label: "Artículos" },
  { href: "/camara-alta", label: "Cámara Alta" },
  { href: "/premium", label: "◆ Ciudadano de Oro" },
  { href: "/mi-republica", label: "Mi República" },
  { href: "/contacto", label: "Contacto" },
] as const;

export function pageMeta(title: string, description: string, path: string) {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | ${site.name}`,
      description,
      url: path,
      siteName: site.name,
      locale: "es_ES",
      type: "website" as const,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "LA REPÚBLICA DEL FÚTBOL — El fútbol pertenece a quienes lo sienten" }],
    },
    twitter: {
      card: "summary_large_image" as const,
      title: `${title} | ${site.name}`,
      description,
      images: ["/opengraph-image"],
    },
  };
}
