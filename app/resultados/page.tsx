import SectionHero from "@/components/SectionHero";
import AdSlot from "@/components/AdSlot";
import { getLeagues, type LeagueData, type Match } from "@/lib/football";
import TeamBadge from "@/components/TeamBadge";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Resultados y clasificación de Primera y Segunda",
  "Clasificación, últimos resultados y próximos partidos de Primera División y Segunda División, con datos reales actualizados.",
  "/resultados"
);
export const revalidate = 3600;

function fmtDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("es-ES", {
    weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid",
  }).format(d);
}

function Team({ name, badge }: { name: string; badge?: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <TeamBadge name={name} badge={badge} size={32} />
      <span className="font-medium">{name}</span>
    </span>
  );
}

function MatchList({ title, matches, played }: { title: string; matches: Match[]; played: boolean }) {
  if (matches.length === 0) return null;
  return (
    <div className="card p-6">
      <h3 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase">{title}</h3>
      <ul className="mt-4 grid gap-2">
        {matches.map((m) => (
          <li key={m.id} className="rounded-xl border border-[#2a2a30] px-4 py-3">
            <p className="text-xs uppercase tracking-widest text-stone-500">
              {fmtDate(m.date)}{m.round ? ` · Jornada ${m.round}` : ""}
            </p>
            <p className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <TeamBadge name={m.home} badge={m.homeBadge} size={28} />
                <span>{m.home}</span>
                <span className="text-stone-500">vs</span>
                <TeamBadge name={m.away} badge={m.awayBadge} size={28} />
                <span>{m.away}</span>
              </span>
              {played && m.homeScore !== null && m.awayScore !== null && (
                <strong className="text-[#f0d98c]">{m.homeScore} – {m.awayScore}</strong>
              )}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function League({ data }: { data: LeagueData }) {
  const updated = data.table[0]?.updatedAt;
  return (
    <section aria-labelledby={`liga-${data.id}`} className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h2 id={`liga-${data.id}`} className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
        {data.name} <span className="gold-text">{data.season}</span>
      </h2>
      <div className="gold-line mt-4 max-w-md" aria-hidden="true" />
      <div className="card mt-8 overflow-x-auto p-2 sm:p-4">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">Clasificación de {data.name}, temporada {data.season}</caption>
          <thead>
            <tr className="border-b border-[#2a2a30] text-xs uppercase tracking-widest text-stone-400">
              <th scope="col" className="px-3 py-3">#</th>
              <th scope="col" className="px-3 py-3">Equipo</th>
              <th scope="col" className="px-3 py-3 text-center">PJ</th>
              <th scope="col" className="px-3 py-3 text-center">G</th>
              <th scope="col" className="px-3 py-3 text-center">E</th>
              <th scope="col" className="px-3 py-3 text-center">P</th>
              <th scope="col" className="px-3 py-3 text-center">GF</th>
              <th scope="col" className="px-3 py-3 text-center">GC</th>
              <th scope="col" className="px-3 py-3 text-center">Dif</th>
              <th scope="col" className="px-3 py-3 text-center">Pts</th>
            </tr>
          </thead>
          <tbody>
            {data.table.map((r) => (
              <tr key={r.rank} className="border-b border-[#2a2a30]/60 last:border-0">
                <td className="px-3 py-2.5 font-bold text-[#f0d98c]">{r.rank}</td>
                <td className="px-3 py-2.5"><Team name={r.team} badge={r.badge} /></td>
                <td className="px-3 py-2.5 text-center">{r.played}</td>
                <td className="px-3 py-2.5 text-center">{r.won}</td>
                <td className="px-3 py-2.5 text-center">{r.drawn}</td>
                <td className="px-3 py-2.5 text-center">{r.lost}</td>
                <td className="px-3 py-2.5 text-center">{r.goalsFor}</td>
                <td className="px-3 py-2.5 text-center">{r.goalsAgainst}</td>
                <td className="px-3 py-2.5 text-center">{r.goalDiff > 0 ? `+${r.goalDiff}` : r.goalDiff}</td>
                <td className="px-3 py-2.5 text-center font-bold">{r.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <MatchList title="Últimos resultados" matches={data.last} played />
        <MatchList title="Próximos partidos" matches={data.next} played={false} />
      </div>
      {updated && <p className="mt-4 text-xs text-stone-500">Clasificación actualizada por la fuente: {updated} (UTC).</p>}
    </section>
  );
}

export default async function Resultados() {
  const { primera, segunda } = await getLeagues();
  return (
    <>
      <SectionHero kicker="Datos reales" title="Resultados" lead="Clasificación, últimos resultados y próximos partidos de Primera y Segunda División, con datos reales de la temporada en curso." />
      {primera ? <League data={primera} /> : (
        <p className="mx-auto max-w-7xl px-4 py-10 text-stone-300 sm:px-6" role="status">
          Ahora mismo no se pudieron cargar los datos de Primera División. Vuelve a intentarlo en unos minutos; preferimos no mostrar nada antes que inventar resultados.
        </p>
      )}
      <AdSlot />
      {segunda ? <League data={segunda} /> : (
        <p className="mx-auto max-w-7xl px-4 py-10 text-stone-300 sm:px-6" role="status">
          Ahora mismo no se pudieron cargar los datos de Segunda División. Vuelve a intentarlo en unos minutos; preferimos no mostrar nada antes que inventar resultados.
        </p>
      )}
      <p className="mx-auto max-w-7xl px-4 pb-4 text-sm text-stone-500 sm:px-6">
        Datos y escudos de los equipos vía {[primera, segunda].filter(Boolean).map((l) => l!.source).filter((v, i, a) => a.indexOf(v) === i).join(" y ") || "la fuente de datos deportivos"}.
        Los escudos pertenecen a sus respectivos clubes.
        {[primera, segunda].some((l) => l && !l.fullTable) &&
          " La fuente gratuita actual solo devuelve los equipos en cabeza de cada clasificación."}
      </p>
    </>
  );
}
