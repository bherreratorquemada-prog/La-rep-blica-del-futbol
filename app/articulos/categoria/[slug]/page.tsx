import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SectionHero from "@/components/SectionHero";
import AdSlot from "@/components/AdSlot";
import ArticleCard from "@/components/ArticleCard";
import CategoryChips from "@/components/CategoryChips";
import { articlesByCategory, getCategory, usedCategories } from "@/lib/articles";
import { getArticulosVigentes } from "@/lib/articulosDb";

export const revalidate = 300;
export const dynamicParams = true;
import { site } from "@/lib/site";

export async function generateStaticParams() {
  return usedCategories(await getArticulosVigentes()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};
  const path = `/articulos/categoria/${category.slug}`;
  const title = `Artículos de ${category.label}`;
  return {
    title,
    description: category.description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | ${site.name}`,
      description: category.description,
      url: path,
      siteName: site.name,
      locale: "es_ES",
      type: "website",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "LA REPÚBLICA DEL FÚTBOL — El fútbol pertenece a quienes lo sienten" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${site.name}`,
      description: category.description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function Categoria({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = getCategory(slug);
  const vigentes = await getArticulosVigentes();
  const list = category ? articlesByCategory(category.slug, vigentes) : [];
  if (!category || list.length === 0) notFound();

  return (
    <>
      <SectionHero kicker="Artículos por categoría" title={category.label} lead={category.description} />
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6" aria-labelledby="lista-categoria">
        <CategoryChips active={category.slug} articles={vigentes} />
        <h2 id="lista-categoria" className="sr-only">
          Artículos de {category.label}
        </h2>
        <p className="mt-6 text-sm text-stone-400" aria-live="polite">
          {list.length === 1 ? "1 artículo en esta categoría." : `${list.length} artículos en esta categoría.`}
        </p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {list.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
        <Link href="/articulos" className="mt-8 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">
          ← Ver todos los artículos y buscar
        </Link>
      </section>
      <AdSlot />
    </>
  );
}
