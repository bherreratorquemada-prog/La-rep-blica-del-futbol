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
  // Demo: aún no se almacena ni se envía a ningún buzón. Al conectar Supabase
  // o un servicio de email, guardar/enviar aquí con variables de entorno de servidor.
  return NextResponse.json({ ok: true });
}
