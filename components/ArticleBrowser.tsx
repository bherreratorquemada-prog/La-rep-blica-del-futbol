"use client";
import { useEffect, useMemo, useState } from "react";
import ArticleCard from "@/components/ArticleCard";
import { categoryOf, type Article } from "@/lib/articles";

// Buscador de artículos en cliente: busca en título, resumen, categoría,
// etiquetas y texto completo, sin distinguir acentos ni mayúsculas.
// Además lee el contador agregado de lecturas para señalar «El más leído»
// solo si hay lecturas reales.

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function searchText(article: Article): string {
  return normalize(
    [
      article.title,
      article.description,
      categoryOf(article).label,
      ...article.tags,
      article.intro,
      ...article.sections.flatMap((s) => [s.heading, ...s.paragraphs]),
    ].join(" ")
  );
}

export default function ArticleBrowser({ articles }: { articles: Article[] }) {
  const [query, setQuery] = useState("");
  const [views, setViews] = useState<Record<string, number>>({});
  const [mostRead, setMostRead] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/articulos/vistas")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setViews(data.views ?? {});
        setMostRead(typeof data.mostRead === "string" ? data.mostRead : null);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const index = useMemo(
    () => articles.map((a) => ({ article: a, text: searchText(a) })),
    [articles]
  );

  const results = useMemo(() => {
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    if (terms.length === 0) return articles;
    return index
      .filter(({ text }) => terms.every((t) => text.includes(t)))
      .map(({ article }) => article);
  }, [query, articles, index]);

  const searching = query.trim().length > 0;
  const mostReadArticle =
    !searching && mostRead ? articles.find((a) => a.slug === mostRead && (views[a.slug] ?? 0) > 0) : undefined;

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="max-w-xl">
        <label htmlFor="buscador-articulos" className="text-sm font-semibold uppercase tracking-wider text-stone-300">
          Buscar artículos
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="buscador-articulos"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Derbi, VAR, cantera, playoff…"
            autoComplete="off"
            className="min-h-11 w-full rounded-full border border-stone-600 bg-stone-900 px-5 py-2.5 text-stone-100 placeholder:text-stone-500 focus:border-[#f0d98c] focus:outline-none focus:ring-2 focus:ring-[#f0d98c]"
          />
          {searching && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-stone-600 px-4 font-semibold text-stone-200 hover:border-[#f0d98c] hover:text-[#f0d98c]"
            >
              Limpiar
            </button>
          )}
        </div>
      </form>

      <p aria-live="polite" className="mt-4 text-sm text-stone-400">
        {searching
          ? results.length === 1
            ? "1 artículo encontrado."
            : `${results.length} artículos encontrados.`
          : `${articles.length} artículos de la redacción.`}
      </p>

      {mostReadArticle && (
        <section aria-labelledby="mas-leido" className="mt-8">
          <h2 id="mas-leido" className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
            El más leído
          </h2>
          <div className="gold-line mt-3 max-w-md" aria-hidden="true" />
          <div className="mt-6 max-w-2xl">
            <ArticleCard article={mostReadArticle} views={views[mostReadArticle.slug]} mostRead />
          </div>
        </section>
      )}

      {results.length > 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {results.map((a) => (
            <ArticleCard key={a.slug} article={a} views={views[a.slug]} mostRead={a.slug === mostRead} />
          ))}
        </div>
      ) : (
        <div className="card mt-8 p-6">
          <p className="leading-relaxed text-stone-300">
            No hay artículos que coincidan con «{query.trim()}». Prueba con otra palabra o explora las categorías.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="btn-gold mt-4 inline-flex min-h-11 items-center rounded-full px-6 py-2.5 font-semibold"
          >
            Ver todos los artículos
          </button>
        </div>
      )}
    </div>
  );
}
