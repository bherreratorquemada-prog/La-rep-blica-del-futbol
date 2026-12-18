import { NextResponse } from "next/server";
import { esArticuloAnticipado } from "@/lib/articles";
import { getArticuloVigente } from "@/lib/articulosDb";
import { premiumFromRequest } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

// Cuerpo de un artículo en ventana anticipada Ciudadano de Oro.
// Público si el artículo no está anticipado; si lo está, exige suscripción
// activa comprobada en servidor. Así el texto no viaja en el HTML público.
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug") ?? "";
  const article = await getArticuloVigente(slug);
  if (!article) {
    return NextResponse.json({ error: "Artículo no encontrado." }, { status: 404 });
  }
  if (esArticuloAnticipado(article)) {
    const { user, premium } = await premiumFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: "Inicia sesión con tu cuenta para leer el acceso anticipado." },
        { status: 401 }
      );
    }
    if (!premium) {
      return NextResponse.json(
        {
          error:
            "Este artículo está en acceso anticipado para Ciudadanos de Oro y se abrirá a todo el mundo 12 horas después de su publicación.",
        },
        { status: 403 }
      );
    }
  }
  return NextResponse.json({ intro: article.intro, sections: article.sections });
}
