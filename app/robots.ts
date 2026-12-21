import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Las páginas privadas/personalizadas usan noindex en sus metadatos.
      // No se bloquean aquí para que Google pueda leer esa directiva.
      disallow: ["/api/", "/admin/", "/login", "/registro"],
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
