"use client";
import { useEffect } from "react";
import { recordArticle } from "@/lib/activity";

// Al abrir un artículo:
// 1) Registra la lectura en el dispositivo (insignias de Mi República).
// 2) Suma 1 al contador agregado y anónimo de lecturas del servidor
//    (/api/articulos/vistas), una sola vez por sesión del navegador y
//    artículo, sin bloquear la lectura y sin cookies nuevas. Ese total
//    es la popularidad que usa la rotación editorial.
export default function ArticleTracker({ slug }: { slug: string }) {
  useEffect(() => {
    recordArticle(slug);
    try {
      const key = `lrf-vista-${slug}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Sin sessionStorage se cuenta igualmente; el servidor limita por IP.
    }
    const payload = JSON.stringify({ slug });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/articulos/vistas", new Blob([payload], { type: "text/plain" }));
    } else {
      fetch("/api/articulos/vistas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  }, [slug]);
  return null;
}
