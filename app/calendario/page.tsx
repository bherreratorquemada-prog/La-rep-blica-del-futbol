import Link from "next/link";
import SectionHero from "@/components/SectionHero";
import AdSlot from "@/components/AdSlot";
import CuentaAtras from "@/components/CuentaAtras";
import TeamBadge from "@/components/TeamBadge";
import { getLeagues, type LeagueData, type Match } from "@/lib/football";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Calendario de la jornada: próximos partidos y últimos resultados",
  "Próximos partidos de Primera y Segunda División agrupados por día, últimos resultados con marcador y cuenta atrás al siguiente encuentro, con datos reales.",
  "/calendario"
);
export const revalidate = 3600;

const diaFmt = new Intl.DateTimeFormat("es-ES", {
  weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Madrid",
});
const horaFmt = new Intl.DateTimeFormat("es-ES", {
  hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid",
});
const diaClaveFmt = new Intl.DateTimeFormat("en-CA", {
  year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Europe/Madrid",
});

function tieneHora(iso: string): boolean {
  // La fuente a veces solo da la fecha: sin hora no inventamos ninguna.
  return /T\d{2}:\d{2}/.test(iso);
}

function FilaPartido({ m, jugado }: { m: Match; jugado: boolean }) {
  const d = new Date(m.date);
  return (
    <li className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2a2a30] px-4 py-3">
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <TeamBadge name={m.home} badge={m.homeBadge} size={30} />
        <span className="font-medium">{m.home}</span>
        <span className="text-stone-500">vs</span>
        <TeamBadge name={m.away} badge={m.awayBadge} size={30} />
        <span className="font-medium">{m.away}</span>
      </span>
      {jugado && m.homeScore !== null && m.awayScore !== null ? (
        <strong className="text-lg text-[#f0d98c]">{m.homeScore} – {m.awayScore}</strong>
      ) : (
        <span className="text-sm font-semibold text-[#f0d98c]">
          {Number.isNaN(d.getTime()) ? "" : tieneHora(m.date) ? horaFmt.format(d) : "Hora por confirmar"}
        </span>
      )}
    </li>
  );
}

function agruparPorDia(matches: Match[]): { dia: string; etiqueta: string; partidos: Match[] }[] {
  const grupos = new Map<string, Match[]>();
  for (const m of matches) {
    const d = new Date(m.date);
    const clave = Number.isNaN(d.getTime()) ? "sin-fecha" : diaClaveFmt.format(d);
    grupos.set(clave, [...(grupos.get(clave) ?? []), m]);
  }
  return [...grupos.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dia, partidos]) => ({
      dia,
      etiqueta:
        dia === "sin-fecha"
          ? "Fecha por confirmar"
          : diaFmt.format(new Date(partidos[0].date)),
      partidos: partidos.sort((a, b) => a.date.localeCompare(b.date)),
    }));
}

function Liga({ data }: { data: LeagueData }) {
  const proximos = agruparPorDia(data.next);
  const ultimos = [...data.last].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <section aria-labelledby={`cal-${data.id}`} className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h2 id={`cal-${data.id}`} className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
        {data.name} <span className="gold-text">{data.season}</span>
      </h2>
      <div className="gold-line mt-4 max-w-md" aria-hidden="true" />
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase">Próximos partidos</h3>
          {proximos.length === 0 ? (
            <p className="mt-3 text-stone-300" role="status">La fuente no devuelve próximos partidos ahora mismo.</p>
          ) : (
            proximos.map((g) => (
              <div key={g.dia} className="mt-5">
                <h4 className="text-sm font-bold uppercase tracking-[0.18em] text-[#f0d98c] first-letter:uppercase">
                  {g.etiqueta}
                </h4>
                <ul className="mt-3 grid gap-2">
                  {g.partidos.map((m) => (
                    <FilaPartido key={m.id} m={m} jugado={false} />
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
        <div className="card p-6">
          <h3 className="font-[family-name:var(--font-display)] text-xl font-bold uppercase">Últimos resultados</h3>
          {ultimos.length === 0 ? (
            <p className="mt-3 text-stone-300" role="status">La fuente no devuelve resultados recientes ahora mismo.</p>
          ) : (
            <ul className="mt-4 grid gap-2">
              {ultimos.map((m) => (
                <FilaPartido key={m.id} m={m} jugado />
              ))}
            </ul>
          )}
          <Link href="/resultados" className="mt-5 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">
            Clasificación completa →
          </Link>
        </div>
      </div>
    </section>
  );
}

export default async function Calendario() {
  const { primera, segunda } = await getLeagues().catch(() => ({ primera: null, segunda: null }));
  const todos = [primera, segunda]
    .flatMap((l) => (l ? l.next.map((m) => ({ liga: l.name, m })) : []))
    .filter(({ m }) => !Number.isNaN(new Date(m.date).getTime()))
    .sort((a, b) => a.m.date.localeCompare(b.m.date));
  const siguiente = todos.find(({ m }) => new Date(m.date).getTime() >= Date.now() - 3 * 60 * 60 * 1000) ?? todos[0];

  return (
    <>
      <SectionHero
        kicker="Datos reales"
        title="Calendario de la jornada"
        lead="Los próximos partidos de Primera y Segunda agrupados por día y los últimos resultados con marcador. Horas en horario peninsular cuando la fuente las publica."
      />
      {siguiente && (
        <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6" aria-label="Próximo partido">
          <div className="card flex flex-wrap items-center justify-between gap-4 border-[#d4af37]/40 p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">
                Próximo partido · {siguiente.liga}
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-lg">
                <TeamBadge name={siguiente.m.home} badge={siguiente.m.homeBadge} size={34} />
                <strong>{siguiente.m.home}</strong>
                <span className="text-stone-500">vs</span>
                <TeamBadge name={siguiente.m.away} badge={siguiente.m.awayBadge} size={34} />
                <strong>{siguiente.m.away}</strong>
              </p>
              <p className="mt-1 text-sm capitalize text-stone-400">
                {diaFmt.format(new Date(siguiente.m.date))}
                {tieneHora(siguiente.m.date) && ` · ${horaFmt.format(new Date(siguiente.m.date))}`}
              </p>
            </div>
            <div className="grid gap-2">
              <CuentaAtras fechaIso={siguiente.m.date} etiqueta="Cuenta atrás" />
              <Link href="/quiniela" className="btn-gold inline-flex min-h-12 items-center justify-center rounded-full px-6">
                Hacer la quiniela →
              </Link>
            </div>
          </div>
        </section>
      )}
      {primera ? (
        <Liga data={primera} />
      ) : (
        <p className="mx-auto max-w-7xl px-4 py-10 text-stone-300 sm:px-6" role="status">
          Ahora mismo no se pudieron cargar los datos de Primera División. Vuelve a intentarlo en unos minutos;
          preferimos no mostrar nada antes que inventar partidos.
        </p>
      )}
      <AdSlot />
      {segunda ? (
        <Liga data={segunda} />
      ) : (
        <p className="mx-auto max-w-7xl px-4 py-10 text-stone-300 sm:px-6" role="status">
          Ahora mismo no se pudieron cargar los datos de Segunda División. Vuelve a intentarlo en unos minutos;
          preferimos no mostrar nada antes que inventar partidos.
        </p>
      )}
      <p className="mx-auto max-w-7xl px-4 pb-4 text-sm text-stone-500 sm:px-6">
        Datos vía{" "}
        {[primera, segunda].filter(Boolean).map((l) => l!.source).filter((v, i, a) => a.indexOf(v) === i).join(" y ") ||
          "la fuente de datos deportivos"}
        . Escudos vía TheSportsDB; pertenecen a sus respectivos clubes.
      </p>
    </>
  );
}
