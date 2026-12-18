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

export async function getViewCounts(): Promise<ViewCounts> {
  const counts: ViewCounts = Object.fromEntries(articles.map((a) => [a.slug, 0]));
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
