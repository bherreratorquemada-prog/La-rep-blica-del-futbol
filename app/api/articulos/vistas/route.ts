import { NextResponse } from "next/server";
import { getArticulosVigentes } from "@/lib/articulosDb";
import { addView, destacadoSlug, getViewCounts, mostReadSlug, sharedStore } from "@/lib/viewsStore";

export const dynamic = "force-dynamic";

// Contador agregado y anónimo de lecturas por artículo. Sin cookies ni
// identificación: solo el total por slug. Sirve para saber cuál es el
// artículo más leído (rotación editorial).

// Rate limit básico en memoria por IP (protección razonable, no infalible).
const hits = new Map<string, { count: number; reset: number }>();
function rateLimited(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now > entry.reset) {
    hits.set(ip, { count: 1, reset: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 60;
}

export async function GET() {
  try {
    const vigentes = await getArticulosVigentes();
    const views = await getViewCounts(vigentes.map((a) => a.slug));
    return NextResponse.json({ views, mostRead: mostReadSlug(views), destacado: destacadoSlug(views), shared: sharedStore });
  } catch {
    return NextResponse.json({ error: "No se pudieron leer las lecturas." }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Demasiadas lecturas seguidas. Espera un minuto." }, { status: 429 });
  }
  // sendBeacon envía text/plain; aceptamos JSON venga como venga.
  let body: unknown;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return NextResponse.json({ error: "Formato no válido." }, { status: 400 });
  }
  const { slug } = (body ?? {}) as Record<string, unknown>;
  const vigentes = await getArticulosVigentes();
  if (typeof slug !== "string" || !vigentes.some((a) => a.slug === slug)) {
    return NextResponse.json({ error: "Artículo no encontrado." }, { status: 422 });
  }
  try {
    const views = await addView(slug);
    return NextResponse.json({ slug, views, shared: sharedStore });
  } catch {
    return NextResponse.json({ error: "No se pudo registrar la lectura." }, { status: 502 });
  }
}
