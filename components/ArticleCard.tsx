import Link from "next/link";
import { categoryOf, esArticuloAnticipado, readingMinutes, ARTICLE_AUTHOR, ARTICLE_DATE_LABEL, type Article } from "@/lib/articles";

export default function ArticleCard({
  article,
  views,
  mostRead = false,
}: {
  article: Article;
  views?: number;
  mostRead?: boolean;
}) {
  const category = categoryOf(article);
  return (
    <article className="card flex flex-col p-6">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold uppercase tracking-[0.2em]">
        <Link
          href={`/articulos/categoria/${category.slug}`}
          className="inline-flex min-h-11 items-center text-[#f0d98c] underline-offset-4 hover:underline"
        >
          {category.label}
        </Link>
        <span className="text-stone-400">· {readingMinutes(article)} min de lectura</span>
        {esArticuloAnticipado(article) && (
          <span className="rounded-full border border-[#d4af37] bg-[#d4af37]/15 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-[#f0d98c]">
            ◆ Anticipado Oro
          </span>
        )}
        {mostRead && typeof views === "number" && views > 0 && (
          <span className="rounded-full bg-[#f0d98c] px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-stone-900">
            El más leído · {views} {views === 1 ? "lectura" : "lecturas"}
          </span>
        )}
      </p>
      <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-semibold leading-snug">
        <Link href={`/articulos/${article.slug}`} className="hover:text-[#f0d98c]">{article.title}</Link>
      </h3>
      <p className="mt-3 flex-1 leading-relaxed text-stone-300">{article.description}</p>
      <p className="mt-4 text-sm text-stone-400">
        {ARTICLE_AUTHOR} · <time dateTime={article.publishedAt}>{ARTICLE_DATE_LABEL}</time>
      </p>
      <Link href={`/articulos/${article.slug}`} className="mt-2 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">
        Leer el artículo →
      </Link>
    </article>
  );
}
