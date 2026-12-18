import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Manifiesto PWA: la web se puede instalar como app en iOS y Android
// (pantalla de inicio, pantalla completa) sin pasar por las tiendas.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "La República del Fútbol",
    short_name: "República",
    description: site.description,
    lang: "es-ES",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0b0b0d",
    theme_color: "#0b0b0d",
    categories: ["sports", "entertainment"],
    icons: [
      { src: "/icon-192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-192", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-512", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
  };
}
