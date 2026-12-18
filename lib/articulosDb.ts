// SOLO SERVIDOR. Artículos vigentes de la rotación editorial.
//
// La rotación (decisión de Blanca, 18 dic 2026) vive en Supabase
// `public.articulos`: máximo 8 visibles, cambio cada 24 h y el más leído
// destacado 4 h más solo si destaca claramente (ver lib/viewsStore.ts).
// La web lee aquí los vigentes con ISR de 5 minutos; si Supabase no está
// configurado, la tabla aún no existe o no hay vigentes, se usan los 8
// estáticos de lib/articles.ts. Nunca se muestran más de 8.
import { articulosEstaticos, MAX_ARTICULOS_VISIBLES, type Article, type ArticleSection } from "./articles";

const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
const anonKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

export const rotacionConfigurada = Boolean(supabaseUrl && anonKey);

interface FilaArticulo {
  slug?: unknown;
  titulo?: unknown;
  descripcion?: unknown;
  categoria?: unknown;
  tags?: unknown;
  seccion_href?: unknown;
  seccion_label?: unknown;
  intro?: unknown;
  secciones?: unknown;
  publicado_en?: unknown;
  premium_hasta?: unknown;
}

function texto(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function seccionesValidas(v: unknown): ArticleSection[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((s) => {
      if (!s || typeof s !== "object") return null;
      const o = s as Record<string, unknown>;
      const heading = texto(o.heading);
      const paragraphs = Array.isArray(o.paragraphs)
        ? o.paragraphs.map(texto).filter(Boolean)
        : [];
      return heading && paragraphs.length ? { heading, paragraphs } : null;
    })
    .filter((s): s is ArticleSection => s !== null);
}

function filaAArticulo(f: FilaArticulo): Article | null {
  const slug = texto(f.slug);
  const title = texto(f.titulo);
  const description = texto(f.descripcion);
  const intro = texto(f.intro);
  const sections = seccionesValidas(f.secciones);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !title || !description || !intro || !sections.length) {
    return null;
  }
  const publicado = texto(f.publicado_en);
  return {
    slug,
    title,
    description,
    category: texto(f.categoria) || "historia",
    tags: Array.isArray(f.tags) ? f.tags.map(texto).filter(Boolean).slice(0, 8) : [],
    sectionHref: texto(f.seccion_href).startsWith("/") ? texto(f.seccion_href) : "/parlamento",
    sectionLabel: texto(f.seccion_label) || "Parlamento",
    publishedAt: publicado || new Date().toISOString(),
    premiumHasta: texto(f.premium_hasta) || undefined,
    visibleDesde: publicado || undefined,
    intro,
    sections,
  };
}

/**
 * Artículos visibles ahora: los vigentes de Supabase (publicado o
 * programado cuya hora ya llegó, sin expirar), máximo 8, o los 8
 * estáticos como fallback. La RLS ya filtra en base de datos; aquí se
 * repite el filtro por prudencia y se valida cada fila.
 */
export async function getArticulosVigentes(): Promise<Article[]> {
  if (!rotacionConfigurada) return articulosEstaticos;
  try {
    const ahora = new Date().toISOString();
    const params = new URLSearchParams({
      select: "slug,titulo,descripcion,categoria,tags,seccion_href,seccion_label,intro,secciones,publicado_en,expira_en,estado,premium_hasta",
      estado: "in.(publicado,programado)",
      publicado_en: `lte.${ahora}`,
      expira_en: `gt.${ahora}`,
      order: "publicado_en.desc",
      limit: String(MAX_ARTICULOS_VISIBLES),
    });
    const res = await fetch(`${supabaseUrl}/rest/v1/articulos?${params}`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
      next: { revalidate: 300 },
    });
    if (!res.ok) return articulosEstaticos;
    const filas = (await res.json()) as FilaArticulo[];
    if (!Array.isArray(filas)) return articulosEstaticos;
    const vigentes = filas
      .map(filaAArticulo)
      .filter((a): a is Article => a !== null)
      .slice(0, MAX_ARTICULOS_VISIBLES);
    // Sin vigentes válidos (tabla vacía o recién creada): fallback honesto.
    return vigentes.length ? vigentes : articulosEstaticos;
  } catch {
    return articulosEstaticos;
  }
}

export async function getArticuloVigente(slug: string): Promise<Article | undefined> {
  const lista = await getArticulosVigentes();
  return lista.find((a) => a.slug === slug);
}
