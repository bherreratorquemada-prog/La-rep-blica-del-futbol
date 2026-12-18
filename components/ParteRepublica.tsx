// El parte de la República: resumen del día en portada, generado solo con
// datos reales ya integrados (clasificación y partidos de Football Charts,
// votos reales de Redis y contador de lecturas). Si una fuente falla, ese
// dato se omite: nunca se inventan cifras.
import Link from "next/link";
import TeamBadge from "@/components/TeamBadge";
import { articles as articulosEstaticos, type Article } from "@/lib/articles";
import { getLeagues, type LeagueData, type Match } from "@/lib/football";
import { allPolls, featuredPoll, type Poll } from "@/lib/polls";
import { getTally } from "@/lib/voteStore";
import { getViewCounts, mostReadSlug } from "@/lib/viewsStore";

const fechaHoyFmt = new Intl.DateTimeFormat("es-ES", {
  weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid",
});
const fechaPartidoFmt = new Intl.DateTimeFormat("es-ES", {
  weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  timeZone: "Europe/Madrid",
});

function proximoPartido(liga: LeagueData | null): Match | null {
  if (!liga || liga.next.length === 0) return null;
  const ahora = Date.now();
  const futuros = liga.next
    .filter((m) => {
      const t = new Date(m.date).getTime();
      return Number.isNaN(t) || t >= ahora - 3 * 60 * 60 * 1000;
    })
    .sort((a, b) => a.date.localeCompare(b.date));
  return futuros[0] ?? liga.next[0];
}

type Renida = { poll: Poll; total: number; diferencia: number; lider: string };

async function votacionMasRenida(): Promise<Renida | null> {
  // Encuestas editoriales (sin Guerra de Aficiones, que tiene su duelo).
  const candidatas = allPolls.filter((p) => p.id !== "aficiones");
  const resultados = await Promise.all(
    candidatas.map(async (poll) => {
      try {
        const tally = await getTally(poll);
        const ordenadas = poll.options
          .map((o) => ({ label: o.label, votos: tally[o.id] ?? 0 }))
          .sort((a, b) => b.votos - a.votos);
        const total = ordenadas.reduce((s, o) => s + o.votos, 0);
        const diferencia = ordenadas.length > 1 ? ordenadas[0].votos - ordenadas[1].votos : total;
        return { poll, total, diferencia, lider: ordenadas[0]?.label ?? "" };
      } catch {
        return null;
      }
    })
  );
  const conVotos = resultados.filter((r): r is Renida => r !== null && r.total > 0);
  if (conVotos.length === 0) return null;
  // La más reñida: menor diferencia relativa; a igualdad, más votos.
  return conVotos.sort(
    (a, b) => a.diferencia / a.total - b.diferencia / b.total || b.total - a.total
  )[0];
}

function PartidoDestacado({ liga, partido }: { liga: LeagueData; partido: Match }) {
  const lider = liga.table[0];
  return (
    <li className="rounded-xl border border-[#2a2a30] px-4 py-3">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#f0d98c]">{liga.name}</p>
      <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        <TeamBadge name={partido.home} badge={partido.homeBadge} size={28} />
        <span className="font-medium">{partido.home}</span>
        <span className="text-stone-500">vs</span>
        <TeamBadge name={partido.away} badge={partido.awayBadge} size={28} />
        <span className="font-medium">{partido.away}</span>
      </p>
      <p className="mt-1.5 text-sm text-stone-400">
        {fechaPartidoFmt.format(new Date(partido.date))}
        {lider && (
          <>
            {" · "}Líder:{" "}
            <span className="inline-flex items-center gap-1.5 align-middle">
              <TeamBadge name={lider.team} badge={lider.badge} size={20} />
              <strong className="text-stone-200">{lider.team}</strong>
            </span>{" "}
            con {lider.points} pts
          </>
        )}
      </p>
    </li>
  );
}

export default async function ParteRepublica({ articles = articulosEstaticos }: { articles?: Article[] }) {
  const [{ primera, segunda }, renida, lecturas] = await Promise.all([
    getLeagues().catch(() => ({ primera: null, segunda: null })),
    votacionMasRenida().catch(() => null),
    getViewCounts(articles.map((a) => a.slug)).catch(() => null),
  ]);

  const hoy = fechaHoyFmt.format(new Date());
  const partidoPrimera = proximoPartido(primera);
  const partidoSegunda = proximoPartido(segunda);
  const slugMasLeido = lecturas ? mostReadSlug(lecturas) : null;
  const articulo = (slugMasLeido ? articles.find((a) => a.slug === slugMasLeido) : undefined) ??
    [...articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0];
  const esMasLeido = Boolean(slugMasLeido && articulo?.slug === slugMasLeido);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6" aria-labelledby="parte">
      <div className="card border-[#d4af37]/40 p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="parte" className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
            El parte de hoy
          </h2>
          <p className="text-sm capitalize text-stone-400">{hoy}</p>
        </div>
        <div className="gold-line mt-4 max-w-md" aria-hidden="true" />
        <p className="mt-3 text-sm uppercase tracking-widest text-stone-500">
          Datos reales del momento · sin cifras inventadas
        </p>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div>
            <h3 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase">Lo que viene</h3>
            {primera && partidoPrimera || segunda && partidoSegunda ? (
              <ul className="mt-3 grid gap-3">
                {primera && partidoPrimera && <PartidoDestacado liga={primera} partido={partidoPrimera} />}
                {segunda && partidoSegunda && <PartidoDestacado liga={segunda} partido={partidoSegunda} />}
              </ul>
            ) : (
              <p className="mt-3 text-stone-300" role="status">
                Ahora mismo no se pudieron cargar los próximos partidos. Preferimos omitirlo antes que inventarlo.
              </p>
            )}
            <Link href="/calendario" className="mt-4 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">
              Calendario de la jornada →
            </Link>
          </div>

          <div>
            <h3 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase">La votación más reñida</h3>
            {renida ? (
              <>
                <p className="mt-3 leading-relaxed text-stone-200">{renida.poll.question}</p>
                <p className="mt-2 text-sm leading-relaxed text-stone-400">
                  Va por delante «{renida.lider}» con solo{" "}
                  {renida.diferencia.toLocaleString("es-ES")}{" "}
                  {renida.diferencia === 1 ? "voto" : "votos"} de ventaja, sobre{" "}
                  {renida.total.toLocaleString("es-ES")} votos reales.
                </p>
              </>
            ) : (
              <>
                <p className="mt-3 leading-relaxed text-stone-200">{featuredPoll.question}</p>
                <p className="mt-2 text-sm leading-relaxed text-stone-400">
                  La votación destacada de la República espera tus votos reales para ponerse reñida.
                </p>
              </>
            )}
            <Link href="/parlamento" className="mt-4 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">
              Votar ahora →
            </Link>
          </div>

          <div>
            <h3 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase">
              {esMasLeido ? "El artículo más leído" : "De la redacción"}
            </h3>
            {articulo && (
              <>
                <p className="mt-3 leading-relaxed text-stone-200">
                  <Link href={`/articulos/${articulo.slug}`} className="font-medium hover:text-[#f0d98c]">
                    {articulo.title}
                  </Link>
                </p>
                {esMasLeido && lecturas && (
                  <p className="mt-2 text-sm text-stone-400">
                    {lecturas[articulo.slug].toLocaleString("es-ES")}{" "}
                    {lecturas[articulo.slug] === 1 ? "lectura registrada" : "lecturas registradas"}.
                  </p>
                )}
              </>
            )}
            <Link href="/quiniela" className="btn-gold mt-4 inline-flex min-h-12 items-center rounded-full px-6">
              Quiniela de la jornada →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
