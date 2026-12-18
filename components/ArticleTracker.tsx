"use client";
import { useEffect } from "react";
import { recordArticle } from "@/lib/activity";

// Registra en el dispositivo que el lector ha abierto este artículo,
// para sus insignias de Mi República. Nada sale del navegador.
export default function ArticleTracker({ slug }: { slug: string }) {
  useEffect(() => { recordArticle(slug); }, [slug]);
  return null;
}
