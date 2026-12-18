import { NextResponse } from "next/server";
import { allPolls, findPoll } from "@/lib/polls";
import { addVote, getTally, sharedStore } from "@/lib/voteStore";
import { premiumFromRequest } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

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
  return entry.count > 30;
}

function payload(pollId: string, tally: Record<string, number>) {
  const total = Object.values(tally).reduce((s, n) => s + n, 0);
  return { poll: pollId, tally, total, shared: sharedStore };
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("poll");
  try {
    if (id) {
      const poll = findPoll(id);
      if (!poll) return NextResponse.json({ error: "Votación no encontrada." }, { status: 404 });
      return NextResponse.json(payload(poll.id, await getTally(poll)));
    }
    const all: Record<string, ReturnType<typeof payload>> = {};
    for (const poll of allPolls) all[poll.id] = payload(poll.id, await getTally(poll));
    return NextResponse.json({ polls: all, shared: sharedStore });
  } catch {
    return NextResponse.json({ error: "No se pudieron leer los votos." }, { status: 502 });
  }
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Demasiados votos seguidos. Espera un minuto." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Formato no válido." }, { status: 400 });
  }
  const { poll: pollId, option } = (body ?? {}) as Record<string, unknown>;
  const poll = findPoll(pollId);
  if (!poll || typeof option !== "string" || !poll.options.some((o) => o.id === option)) {
    return NextResponse.json({ error: "Voto no válido." }, { status: 422 });
  }
  // Votación exclusiva Ciudadano de Oro: el resultado es público, pero
  // votar exige suscripción activa comprobada en servidor.
  if (poll.premium) {
    const { user, premium } = await premiumFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { error: "Inicia sesión con tu cuenta para votar en la votación de Ciudadanos de Oro." },
        { status: 401 }
      );
    }
    if (!premium) {
      return NextResponse.json(
        {
          error:
            "Esta votación es exclusiva de Ciudadanos de Oro. La suscripción se activa en enero de 2027.",
        },
        { status: 403 }
      );
    }
  }
  // Anti-doble-voto razonable: cookie httpOnly por votación (el cliente
  // además guarda su voto en localStorage). No es un sistema electoral.
  const cookieName = `lrf-voto-${poll.id}`;
  const cookies = request.headers.get("cookie") ?? "";
  const already = cookies.split(";").some((c) => c.trim().startsWith(`${cookieName}=`));
  try {
    if (already) {
      return NextResponse.json({ ...payload(poll.id, await getTally(poll)), alreadyVoted: true });
    }
    const tally = await addVote(poll, option);
    const res = NextResponse.json(payload(poll.id, tally));
    res.cookies.set(cookieName, option, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "No se pudo registrar el voto." }, { status: 502 });
  }
}
