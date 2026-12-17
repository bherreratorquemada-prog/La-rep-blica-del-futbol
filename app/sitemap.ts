import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/parlamento", "/tribunal-supremo", "/multiverso", "/bolsa-del-futbol", "/guerra-de-aficiones", "/laboratorio", "/mi-republica", "/privacidad", "/terminos", "/cookies"];
  return paths.map((p) => ({
    url: `${site.url}${p}`,
    lastModified: new Date(),
    changeFrequency: p === "" ? "daily" : "weekly",
    priority: p === "" ? 1 : 0.8,
  }));
}
