import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PiezaCamaraAltaClient from "@/components/PiezaCamaraAlta";
import { camaraAlta, piezaCamaraAlta } from "@/lib/camaraAlta";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return camaraAlta.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pieza = piezaCamaraAlta(slug);
  if (!pieza) return {};
  const path = `/camara-alta/${pieza.slug}`;
  return {
    title: pieza.titulo,
    description: pieza.resumen,
    alternates: { canonical: path },
    openGraph: {
      title: `${pieza.titulo} | Cámara Alta · ${site.name}`,
      description: pieza.resumen,
      url: path,
      siteName: site.name,
      locale: "es_ES",
      type: "article",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: "LA REPÚBLICA DEL FÚTBOL — El fútbol pertenece a quienes lo sienten",
        },
      ],
    },
  };
}

export default async function PiezaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pieza = piezaCamaraAlta(slug);
  if (!pieza) notFound();
  return <PiezaCamaraAltaClient pieza={pieza} />;
}
