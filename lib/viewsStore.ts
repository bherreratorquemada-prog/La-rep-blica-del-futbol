import { articles } from "./articles";
import { redis, sharedStore } from "./redis";

// Contador de lecturas por artículo (popularidad para la rotación
// editorial). Contador agregado y anónimo: solo se guarda el total por
// slug en un hash de Redis (`lrf:articulos:vistas`), sin cookies ni
// identificación del lector. Sin Redis, memoria del servidor.

export { sharedStore };

const KEY = "lrf:articulos:vistas";
const memory = new Map<string, number>();

export type ViewCounts = Record<string, number>;

export async function getViewCounts(slugs?: string[]): Promise<ViewCounts> {
  const lista = slugs?.length ? slugs : articles.map((a) => a.slug);
  const counts: ViewCounts = Object.fromEntries(lista.map((slug) => [slug, 0]));
  if (sharedStore) {
    const [flat] = await redis([["HGETALL", KEY]]);
    if (Array.isArray(flat)) {
      for (let i = 0; i + 1 < flat.length; i += 2) {
        const slug = String(flat[i]);
        if (slug in counts) counts[slug] = Number(flat[i + 1]) || 0;
      }
    }
    return counts;
  }
  for (const slug of Object.keys(counts)) counts[slug] = memory.get(slug) ?? 0;
  return counts;
}

export async function addView(slug: string): Promise<number> {
  if (sharedStore) {
    const [value] = await redis([["HINCRBY", KEY, slug, "1"]]);
    return Number(value) || 0;
  }
  const next = (memory.get(slug) ?? 0) + 1;
  memory.set(slug, next);
  return next;
}

/** Slug del artículo más leído, o null si aún no hay lecturas reales. */
export function mostReadSlug(counts: ViewCounts): string | null {
  let best: string | null = null;
  let bestCount = 0;
  for (const [slug, count] of Object.entries(counts)) {
    if (count > bestCount) {
      best = slug;
      bestCount = count;
    }
  }
  return best;
}

/**
 * Artículo que merece quedarse 4 h más en la rotación, o null.
 * Regla de Blanca: solo si uno destaca claramente como el más leído.
 * Si hay empate en cabeza, o la ventaja es pequeña, cambian todos.
 * «Destaca claramente» = al menos 10 lecturas en el ciclo, al menos
 * 5 más que el segundo y al menos un 50 % más que el segundo.
 */
export function destacadoSlug(counts: ViewCounts): string | null {
  const ordenados = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (!ordenados.length) return null;
  const [slug, top] = ordenados[0];
  const segundo = ordenados[1]?.[1] ?? 0;
  if (top < 10) return null;
  if (top - segundo < 5) return null;
  if (top < segundo * 1.5) return null;
  return slug;
}
