import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { articles, usedCategories } from "@/lib/articles";
import { camaraAlta } from "@/lib/camaraAlta";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/parlamento", "/quiniela", "/predicciones", "/ranking", "/tribunal-supremo", "/multiverso", "/bolsa-del-futbol", "/guerra-de-aficiones", "/laboratorio", "/resultados", "/calendario", "/tarjeta", "/articulos", "/camara-alta", "/premium", "/mi-republica", "/cuenta", "/contacto", "/privacidad", "/terminos", "/cookies"];
  const main = paths.map((p) => ({
    url: `${site.url}${p}`,
    lastModified: new Date(),
    changeFrequency: p === "" ? ("daily" as const) : ("weekly" as const),
    priority: p === "" ? 1 : 0.8,
  }));
  const articleEntries = articles.map((a) => ({
    url: `${site.url}/articulos/${a.slug}`,
    lastModified: new Date(a.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  const categoryEntries = usedCategories().map((c) => ({
    url: `${site.url}/articulos/categoria/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));
  const camaraEntries = camaraAlta.map((pieza) => ({
    url: `${site.url}/camara-alta/${pieza.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
  return [...main, ...categoryEntries, ...articleEntries, ...camaraEntries];
}
