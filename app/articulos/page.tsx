import Link from "next/link";
import SectionHero from "@/components/SectionHero";
import AdSlot from "@/components/AdSlot";
import { articles, readingMinutes, ARTICLE_AUTHOR, ARTICLE_DATE_LABEL } from "@/lib/articles";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Artículos: cultura e historia del fútbol español",
  "Artículos originales de La República del Fútbol sobre Segunda División, derbis, VAR, cantera, aficiones viajeras, estadios históricos y la economía de los clubes modestos.",
  "/articulos"
);

export default function Articulos() {
  return (
    <>
      <SectionHero
        kicker="La redacción"
        title="Artículos"
        lead="Cultura, historia y análisis del fútbol español, escritos por la redacción de la República. Sin humo: piezas para leer con calma y debatir después en el Parlamento."
      />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6" aria-labelledby="lista-articulos">
        <h2 id="lista-articulos" className="sr-only">Lista de artículos</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {articles.map((a) => (
            <article key={a.slug} className="card flex flex-col p-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">
                {a.tag} · {readingMinutes(a)} min de lectura
              </p>
              <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-semibold leading-snug">
                <Link href={`/articulos/${a.slug}`} className="hover:text-[#f0d98c]">{a.title}</Link>
              </h3>
              <p className="mt-3 flex-1 leading-relaxed text-stone-300">{a.description}</p>
              <p className="mt-4 text-sm text-stone-400">
                {ARTICLE_AUTHOR} · <time dateTime={a.publishedAt}>{ARTICLE_DATE_LABEL}</time>
              </p>
              <Link href={`/articulos/${a.slug}`} className="mt-4 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">
                Leer el artículo →
              </Link>
            </article>
          ))}
        </div>
      </section>
      <AdSlot />
    </>
  );
}
