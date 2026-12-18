import { NextResponse } from "next/server";
import { obtenerSuscripcionStripe, stripeWebhookConfigured, verificarFirmaWebhook } from "@/lib/stripe";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

// Webhook de Stripe: única vía que concede o retira el premium.
// Escribe public.suscripciones con service role (el cliente no puede).
// Sin STRIPE_WEBHOOK_SECRET o sin SUPABASE_SERVICE_ROLE_KEY responde 503:
// inerte hasta la activación de enero, sin simular nada.

type StripeObject = Record<string, unknown>;

function texto(v: unknown): string | null {
  return typeof v === "string" && v ? v : null;
}

function fechaDe(segundos: unknown): string | null {
  return typeof segundos === "number" && segundos > 0
    ? new Date(segundos * 1000).toISOString()
    : null;
}

function estadoDesdeStripe(status: string | null): "activa" | "cancelada" | "past_due" | "inactiva" {
  if (status === "active" || status === "trialing") return "activa";
  if (status === "past_due" || status === "unpaid") return "past_due";
  if (status === "canceled" || status === "incomplete_expired") return "cancelada";
  return "inactiva";
}

export async function POST(request: Request) {
  if (!stripeWebhookConfigured || !getSupabaseAdmin()) {
    return NextResponse.json(
      { error: "Pagos aún no activados." },
      { status: 503 }
    );
  }

  const payload = await request.text();
  if (!verificarFirmaWebhook(payload, request.headers.get("stripe-signature"))) {
    return NextResponse.json({ error: "Firma no válida." }, { status: 400 });
  }

  let evento: { type?: string; data?: { object?: StripeObject } };
  try {
    evento = JSON.parse(payload) as typeof evento;
  } catch {
    return NextResponse.json({ error: "Formato no válido." }, { status: 400 });
  }

  const tipo = evento.type ?? "";
  const objeto = evento.data?.object ?? {};
  const admin = getSupabaseAdmin()!;

  try {
    if (tipo === "checkout.session.completed") {
      const userId =
        texto(objeto.client_reference_id) ??
        texto((objeto.metadata as StripeObject | undefined)?.user_id);
      const subscriptionId = texto(objeto.subscription);
      if (!userId || !subscriptionId) return NextResponse.json({ received: true });
      const sub = await obtenerSuscripcionStripe(subscriptionId);
      const { error } = await admin.from("suscripciones").upsert(
        {
          user_id: userId,
          plan: "ciudadano-de-oro",
          estado: estadoDesdeStripe(texto(sub?.status) ?? "active"),
          stripe_customer_id: texto(objeto.customer),
          stripe_subscription_id: subscriptionId,
          periodo_fin: fechaDe(sub?.current_period_end),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );
      if (error) throw error;
    } else if (
      tipo === "customer.subscription.updated" ||
      tipo === "customer.subscription.deleted"
    ) {
      const subscriptionId = texto(objeto.id);
      const userId = texto((objeto.metadata as StripeObject | undefined)?.user_id);
      if (!subscriptionId) return NextResponse.json({ received: true });
      const estado =
        tipo === "customer.subscription.deleted"
          ? "cancelada"
          : estadoDesdeStripe(texto(objeto.status));
      const cambios = {
        estado,
        stripe_customer_id: texto(objeto.customer),
        stripe_subscription_id: subscriptionId,
        periodo_fin: fechaDe(objeto.current_period_end),
        updated_at: new Date().toISOString(),
      };
      const { error } = userId
        ? await admin
            .from("suscripciones")
            .upsert({ user_id: userId, plan: "ciudadano-de-oro", ...cambios }, { onConflict: "user_id" })
        : await admin
            .from("suscripciones")
            .update(cambios)
            .eq("stripe_subscription_id", subscriptionId);
      if (error) throw error;
    } else if (tipo === "invoice.payment_failed") {
      const subscriptionId = texto(objeto.subscription);
      if (subscriptionId) {
        const { error } = await admin
          .from("suscripciones")
          .update({ estado: "past_due", updated_at: new Date().toISOString() })
          .eq("stripe_subscription_id", subscriptionId);
        if (error) throw error;
      }
    }
    // El resto de eventos se confirman sin acción.
    return NextResponse.json({ received: true });
  } catch {
    // 500 para que Stripe reintente el evento.
    return NextResponse.json({ error: "No se pudo procesar el evento." }, { status: 500 });
  }
}
