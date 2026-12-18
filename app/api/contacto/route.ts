import { NextResponse } from "next/server";

// Rate limit básico en memoria (por IP). En producción multi-instancia,
// sustituir por un almacén compartido (p. ej. Upstash/Redis).
const hits = new Map<string, { count: number; reset: number }>();
const WINDOW_MS = 60_000;
const MAX = 5;

function rateLimited(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now > entry.reset) { hits.set(ip, { count: 1, reset: now + WINDOW_MS }); return false; }
  entry.count += 1;
  return entry.count > MAX;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Demasiados envíos. Espera un minuto." }, { status: 429 });
  }
  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Formato no válido." }, { status: 400 });
  }
  const { name, email, message, website } = (body ?? {}) as Record<string, unknown>;
  // Honeypot: si un bot rellena el campo oculto, fingimos éxito y descartamos.
  if (typeof website === "string" && website.length > 0) return NextResponse.json({ ok: true });
  if (typeof name !== "string" || name.trim().length < 2 || name.length > 80) {
    return NextResponse.json({ error: "Nombre no válido." }, { status: 422 });
  }
  if (typeof email !== "string" || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Email no válido." }, { status: 422 });
  }
  if (typeof message !== "string" || message.trim().length < 10 || message.length > 2000) {
    return NextResponse.json({ error: "El mensaje debe tener entre 10 y 2000 caracteres." }, { status: 422 });
  }
  const clean = { name: name.trim(), email: email.trim(), message: message.trim() };

  // Destino 1: buzón en Redis (Upstash, variables KV_* que inyecta Vercel).
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  // Destino 2: correo vía Resend, si están configuradas RESEND_API_KEY y
  // CONTACT_EMAIL_TO (correo destino de la propietaria; sin ellas no se envía).
  const resendKey = process.env.RESEND_API_KEY;
  const contactTo = process.env.CONTACT_EMAIL_TO;
  const contactFrom = process.env.CONTACT_EMAIL_FROM ?? "La República del Fútbol <onboarding@resend.dev>";

  if ((!redisUrl || !redisToken) && (!resendKey || !contactTo)) {
    return NextResponse.json(
      { error: "El buzón no está disponible ahora mismo. Inténtalo más tarde." },
      { status: 503 }
    );
  }

  let delivered = false;

  if (redisUrl && redisToken) {
    try {
      const entry = JSON.stringify({ ...clean, at: new Date().toISOString() });
      const res = await fetch(`${redisUrl}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${redisToken}`, "Content-Type": "application/json" },
        body: JSON.stringify([
          ["LPUSH", "lrf:contacto", entry],
          ["LTRIM", "lrf:contacto", "0", "499"],
        ]),
        cache: "no-store",
      });
      if (res.ok) delivered = true;
    } catch { /* se intenta el correo */ }
  }

  if (resendKey && contactTo) {
    try {
      const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: contactFrom,
          to: [contactTo],
          reply_to: clean.email,
          subject: `Contacto web: mensaje de ${clean.name}`,
          text: `Nombre: ${clean.name}\nEmail: ${clean.email}\n\n${clean.message}`,
          html: `<p><strong>Nombre:</strong> ${esc(clean.name)}</p><p><strong>Email:</strong> ${esc(clean.email)}</p><p>${esc(clean.message).replace(/\n/g, "<br>")}</p>`,
        }),
        cache: "no-store",
      });
      if (res.ok) delivered = true;
    } catch { /* queda el buzón Redis si funcionó */ }
  }

  if (!delivered) {
    return NextResponse.json(
      { error: "No se pudo entregar tu mensaje. Inténtalo de nuevo." },
      { status: 502 }
    );
  }
  return NextResponse.json({ ok: true });
}
