// Cámara Alta: sección exclusiva de Ciudadanos de Oro.
// Aquí solo viven los metadatos públicos (título y resumen). El cuerpo de
// cada pieza está en lib/camaraAltaContenido.ts, que solo importa el
// servidor y se sirve tras comprobar la suscripción: quien no es premium
// ve la portada de la sección y el candado, nunca el texto.

export type PiezaCamaraAlta = {
  slug: string;
  titulo: string;
  resumen: string;
  tema: string;
  minutos: number;
};

export const camaraAlta: PiezaCamaraAlta[] = [
  {
    slug: "como-se-gana-una-liga-en-febrero",
    titulo: "Cómo se gana una liga en febrero (y cómo se pierde)",
    resumen:
      "El tramo que separa a los campeones de los aspirantes no es abril: es el invierno. Rotaciones, calendario europeo y gestión del vestuario cuando el cansancio aprieta.",
    tema: "Análisis",
    minutos: 6,
  },
  {
    slug: "el-arte-de-defender-un-resultado",
    titulo: "El arte de defender un resultado sin encerrarse",
    resumen:
      "Replegar no es rendirse. Bloque medio, presión tras pérdida y cambios que protegen sin renunciar a la contra: la táctica de los equipos que saben sufrir.",
    tema: "Táctica",
    minutos: 5,
  },
  {
    slug: "lo-que-tu-equipo-no-te-cuenta-del-mercado",
    titulo: "Lo que tu equipo no te cuenta del mercado de fichajes",
    resumen:
      "Límites salariales, amortizaciones y cesiones con opción obligatoria: la contabilidad que decide qué fichajes son posibles antes de que ruede el balón.",
    tema: "Economía del fútbol",
    minutos: 7,
  },
];

export function piezaCamaraAlta(slug: string): PiezaCamaraAlta | undefined {
  return camaraAlta.find((p) => p.slug === slug);
}
