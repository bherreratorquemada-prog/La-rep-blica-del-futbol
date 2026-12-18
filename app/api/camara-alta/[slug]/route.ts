import { NextResponse } from "next/server";
import { cuerposCamaraAlta } from "@/lib/camaraAltaContenido";
import { piezaCamaraAlta } from "@/lib/camaraAlta";
import { premiumFromRequest } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

// Cuerpo de una pieza de la Cámara Alta: solo para Ciudadanos de Oro con
// suscripción activa, comprobado en servidor. Sin premium, 403 y ningún
// texto de la pieza sale del servidor.
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const pieza = piezaCamaraAlta(slug);
  const cuerpo = cuerposCamaraAlta[slug];
  if (!pieza || !cuerpo) {
    return NextResponse.json({ error: "Pieza no encontrada." }, { status: 404 });
  }
  const { user, premium } = await premiumFromRequest(request);
  if (!user) {
    return NextResponse.json(
      { error: "Inicia sesión con tu cuenta para leer la Cámara Alta." },
      { status: 401 }
    );
  }
  if (!premium) {
    return NextResponse.json(
      {
        error:
          "La Cámara Alta es exclusiva de Ciudadanos de Oro. La suscripción se activa en enero de 2027.",
      },
      { status: 403 }
    );
  }
  return NextResponse.json({ pieza, cuerpo });
}
