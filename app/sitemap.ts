import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { articles } from "@/lib/articles";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/parlamento", "/tribunal-supremo", "/multiverso", "/bolsa-del-futbol", "/guerra-de-aficiones", "/laboratorio", "/resultados", "/articulos", "/mi-republica", "/privacidad", "/terminos", "/cookies"];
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
  return [...main, ...articleEntries];
}
