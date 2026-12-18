import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AdSlot from "@/components/AdSlot";
import ArticleTracker from "@/components/ArticleTracker";
import Comments from "@/components/Comments";
import { categoryOf, esArticuloAnticipado, fechaArticulo, readingMinutes, relatedArticles, ARTICLE_AUTHOR } from "@/lib/articles";
import { getArticulosVigentes } from "@/lib/articulosDb";

export const revalidate = 300;
export const dynamicParams = true;
import CuerpoArticuloAnticipado from "@/components/CuerpoArticuloAnticipado";
import { site } from "@/lib/site";

export async function generateStaticParams() {
  return (await getArticulosVigentes()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = (await getArticulosVigentes()).find((a) => a.slug === slug);
  if (!article) return {};
  const path = `/articulos/${article.slug}`;
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: path },
    openGraph: {
      title: `${article.title} | ${site.name}`,
      description: article.description,
      url: path,
      siteName: site.name,
      locale: "es_ES",
      type: "article",
      publishedTime: article.publishedAt,
      authors: [ARTICLE_AUTHOR],
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "LA REPÚBLICA DEL FÚTBOL — El fútbol pertenece a quienes lo sienten" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${article.title} | ${site.name}`,
      description: article.description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function Articulo({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const vigentes = await getArticulosVigentes();
  const article = vigentes.find((a) => a.slug === slug);
  if (!article) notFound();

  const category = categoryOf(article);
  const anticipado = esArticuloAnticipado(article);
  const related = relatedArticles(article, 3, vigentes);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.description,
    inLanguage: "es-ES",
    datePublished: article.publishedAt,
    author: { "@type": "Organization", name: ARTICLE_AUTHOR },
    publisher: { "@type": "Organization", name: site.name },
    mainEntityOfPage: `${site.url}/articulos/${article.slug}`,
    articleSection: category.label,
    keywords: article.tags.join(", "),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ArticleTracker slug={article.slug} />
      <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.3em]">
          <Link href={`/articulos/categoria/${category.slug}`} className="inline-flex min-h-11 items-center text-[#f0d98c] underline-offset-4 hover:underline">
            {category.label}
          </Link>
        </p>
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl font-bold leading-tight sm:text-5xl">{article.title}</h1>
        <p className="mt-5 text-sm text-stone-400">
          {ARTICLE_AUTHOR} · <time dateTime={article.publishedAt}>{fechaArticulo(article)}</time> · {readingMinutes(article)} min de lectura
        </p>
        <div className="gold-line mt-8 max-w-md" aria-hidden="true" />
        {anticipado && article.premiumHasta ? (
          <CuerpoArticuloAnticipado slug={article.slug} apertura={article.premiumHasta} />
        ) : (
          <>
            <p className="mt-8 text-lg leading-relaxed text-stone-200">{article.intro}</p>
            {article.sections.map((s) => (
              <section key={s.heading} className="mt-10">
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold uppercase leading-snug">{s.heading}</h2>
                {s.paragraphs.map((p, i) => (
                  <p key={i} className="mt-4 leading-relaxed text-stone-300">{p}</p>
                ))}
              </section>
            ))}
          </>
        )}
        <div className="card mt-12 p-6">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold uppercase">Sigue el debate en la República</h2>
          <p className="mt-2 leading-relaxed text-stone-300">
            Este artículo conversa con la sección de {article.sectionLabel}. Entra, vota y defiende tu postura.
          </p>
          <Link href={article.sectionHref} className="btn-gold mt-5 inline-flex min-h-11 items-center rounded-full px-6 py-2.5 font-semibold">
            Ir a {article.sectionLabel} →
          </Link>
        </div>
        <p className="mt-8 text-sm text-stone-400">
          Etiquetas: {article.tags.join(" · ")}
        </p>
      </article>
      <Comments slug={article.slug} />
      <AdSlot />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6" aria-labelledby="mas-articulos">
        <h2 id="mas-articulos" className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">Más artículos</h2>
        <div className="gold-line mt-4 max-w-md" aria-hidden="true" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((a) => (
            <article key={a.slug} className="card flex flex-col p-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em]">
                <Link href={`/articulos/categoria/${categoryOf(a).slug}`} className="inline-flex min-h-11 items-center text-[#f0d98c] underline-offset-4 hover:underline">{categoryOf(a).label}</Link>
                <span className="text-stone-400"> · {readingMinutes(a)} min</span>
              </p>
              <h3 className="mt-3 flex-1 font-[family-name:var(--font-display)] text-xl font-semibold leading-snug">
                <Link href={`/articulos/${a.slug}`} className="hover:text-[#f0d98c]">{a.title}</Link>
              </h3>
              <Link href={`/articulos/${a.slug}`} className="mt-4 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">Leer →</Link>
            </article>
          ))}
        </div>
        <Link href="/articulos" className="mt-8 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">Ver todos los artículos →</Link>
      </section>
    </>
  );
}
