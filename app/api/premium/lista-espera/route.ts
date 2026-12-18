import { NextResponse } from "next/server";
import { redis, sharedStore } from "@/lib/redis";
import { getSupabaseAdmin, userFromRequest } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

// Lista de espera real de Ciudadano de Oro mientras los pagos no están
// activados. Solo guarda el correo con consentimiento expreso para avisar
// de la activación en enero. Destinos: public.lista_espera_premium si hay
// sesión y service role; y/o Redis compartido (conjunto de correos).
// Sin ningún destino disponible responde 503 honesto, sin fingir registro.

const hits = new Map<string, { count: number; reset: number }>();
function rateLimited(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now > entry.reset) {
    hits.set(ip, { count: 1, reset: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 5;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Demasiados envíos. Espera un minuto." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Formato no válido." }, { status: 400 });
  }
  const { email, consentimiento, website } = (body ?? {}) as Record<string, unknown>;
  // Honeypot antispam: si un bot rellena el campo oculto, se descarta.
  if (typeof website === "string" && website.length > 0) {
    return NextResponse.json({ ok: true });
  }
  if (typeof email !== "string" || email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return NextResponse.json({ error: "Escribe un correo válido." }, { status: 422 });
  }
  if (consentimiento !== true) {
    return NextResponse.json(
      { error: "Marca la casilla de consentimiento para que podamos avisarte." },
      { status: 422 }
    );
  }
  const correo = email.trim().toLowerCase();
  const user = await userFromRequest(request);
  let guardado = false;

  const admin = getSupabaseAdmin();
  if (admin) {
    const { error } = await admin
      .from("lista_espera_premium")
      .upsert(
        { user_id: user?.id ?? null, email: correo, consentimiento: true },
        { onConflict: "email", ignoreDuplicates: true }
      );
    if (!error) guardado = true;
  }
  if (sharedStore) {
    try {
      await redis([["SADD", "lrf:premium:lista-espera", correo]]);
      guardado = true;
    } catch {
      // Queda el otro destino si funcionó.
    }
  }

  if (!guardado) {
    return NextResponse.json(
      { error: "La lista de espera no está disponible ahora mismo. Inténtalo más tarde." },
      { status: 503 }
    );
  }
  return NextResponse.json({ ok: true });
}
