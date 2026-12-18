import { NextResponse } from "next/server";
import { crearCheckoutPremium, stripeConfigured } from "@/lib/stripe";
import { userFromRequest } from "@/lib/supabaseAdmin";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

// Estado de activación de pagos (para que la página /premium sepa si mostrar
// «suscribirse» o la lista de espera de enero). No expone ninguna clave.
export async function GET() {
  return NextResponse.json({ pagosActivos: stripeConfigured });
}

// Crea la sesión de Stripe Checkout de la suscripción Ciudadano de Oro.
// Sin claves de Stripe responde 503 honesto: no se simula ningún pago.
export async function POST(request: Request) {
  if (!stripeConfigured) {
    return NextResponse.json(
      {
        error:
          "Los pagos aún no están activados. La suscripción Ciudadano de Oro se activa en enero de 2027; apúntate a la lista de espera y te avisaremos.",
        pagosActivos: false,
      },
      { status: 503 }
    );
  }
  const user = await userFromRequest(request);
  if (!user) {
    return NextResponse.json(
      { error: "Inicia sesión con tu cuenta gratuita antes de suscribirte." },
      { status: 401 }
    );
  }
  try {
    const url = await crearCheckoutPremium({
      userId: user.id,
      email: user.email ?? null,
      siteUrl: site.url.replace(/\/$/, ""),
    });
    return NextResponse.json({ url });
  } catch {
    return NextResponse.json(
      { error: "No se pudo iniciar el pago ahora mismo. Inténtalo de nuevo en unos minutos." },
      { status: 502 }
    );
  }
}
