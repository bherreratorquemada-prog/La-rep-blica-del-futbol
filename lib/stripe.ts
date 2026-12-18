// SOLO SERVIDOR. Nunca importar desde componentes cliente ni exponer claves.
//
// Integración Stripe preparada y DESACTIVADA: sin STRIPE_SECRET_KEY y
// STRIPE_PRICE_ID_PREMIUM en el entorno del servidor, stripeConfigured es
// false y las rutas responden 503 «pagos aún no activados». Se usa la API
// REST de Stripe directamente (sin SDK) para no añadir dependencias.
//
// Activación en enero (ver README): cuenta Stripe de la propietaria,
// producto «Ciudadano de Oro» con precio recurrente 4,99 €/mes, claves en
// Vercel y webhook apuntando a /api/premium/webhook.
import { createHmac, timingSafeEqual } from "node:crypto";

const secretKey = process.env.STRIPE_SECRET_KEY ?? "";
const priceId = process.env.STRIPE_PRICE_ID_PREMIUM ?? "";
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET ?? "";

export const stripeConfigured = Boolean(secretKey && priceId);
export const stripeWebhookConfigured = Boolean(secretKey && webhookSecret);

const STRIPE_API = "https://api.stripe.com/v1";

async function stripePost(path: string, params: Record<string, string>): Promise<Record<string, unknown>> {
  const res = await fetch(`${STRIPE_API}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(params).toString(),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const err = data.error as { message?: string } | undefined;
    throw new Error(err?.message ?? `Stripe HTTP ${res.status}`);
  }
  return data;
}

/**
 * Crea una sesión de Stripe Checkout de suscripción (4,99 €/mes según el
 * precio configurado en Stripe). El user_id viaja en client_reference_id y
 * metadata para que el webhook sepa a quién activar el premium.
 */
export async function crearCheckoutPremium(opts: {
  userId: string;
  email: string | null;
  siteUrl: string;
}): Promise<string> {
  const params: Record<string, string> = {
    mode: "subscription",
    "line_items[0][price]": priceId,
    "line_items[0][quantity]": "1",
    client_reference_id: opts.userId,
    "metadata[user_id]": opts.userId,
    "subscription_data[metadata][user_id]": opts.userId,
    success_url: `${opts.siteUrl}/premium?estado=activado`,
    cancel_url: `${opts.siteUrl}/premium?estado=cancelado`,
    allow_promotion_codes: "true",
  };
  if (opts.email) params.customer_email = opts.email;
  const session = await stripePost("/checkout/sessions", params);
  const url = session.url;
  if (typeof url !== "string" || !url) throw new Error("Stripe no devolvió URL de pago.");
  return url;
}

/** Recupera una suscripción de Stripe (para periodo y estado en el webhook). */
export async function obtenerSuscripcionStripe(
  subscriptionId: string
): Promise<Record<string, unknown> | null> {
  const res = await fetch(`${STRIPE_API}/subscriptions/${encodeURIComponent(subscriptionId)}`, {
    headers: { Authorization: `Bearer ${secretKey}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json().catch(() => null)) as Record<string, unknown> | null;
}

/**
 * Verifica la firma de un webhook de Stripe (esquema t=...,v1=... con
 * HMAC-SHA256 sobre `${t}.${payload}` y tolerancia de 5 minutos).
 */
export function verificarFirmaWebhook(payload: string, signatureHeader: string | null): boolean {
  if (!webhookSecret || !signatureHeader) return false;
  const parts = Object.fromEntries(
    signatureHeader.split(",").map((p) => {
      const i = p.indexOf("=");
      return [p.slice(0, i).trim(), p.slice(i + 1).trim()];
    })
  );
  const t = parts.t;
  const v1 = parts.v1;
  if (!t || !v1) return false;
  const edad = Math.abs(Date.now() / 1000 - Number(t));
  if (!Number.isFinite(edad) || edad > 300) return false;
  const esperado = createHmac("sha256", webhookSecret).update(`${t}.${payload}`).digest("hex");
  const a = Buffer.from(esperado);
  const b = Buffer.from(v1);
  return a.length === b.length && timingSafeEqual(a, b);
}
