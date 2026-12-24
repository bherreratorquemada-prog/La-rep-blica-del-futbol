import Link from "next/link";
import VoteCard from "@/components/VoteCard";
import AdSlot from "@/components/AdSlot";
import { FanRankingMini } from "@/components/FanWar";
import { indexTable } from "@/lib/indice";
import { featuredPoll, premiumPoll } from "@/lib/polls";
import VerdictSummary from "@/components/VerdictSummary";
import { getLeagues } from "@/lib/football";
import TeamBadge from "@/components/TeamBadge";
import { categoryOf, readingMinutes } from "@/lib/articles";
import { getArticulosVigentes } from "@/lib/articulosDb";
import { pageMeta } from "@/lib/site";
import ContactForm from "@/components/ContactForm";
import ParteRepublica from "@/components/ParteRepublica";
import DueloAficiones from "@/components/DueloAficiones";
import RetencionDiaria from "@/components/RetencionDiaria";
import CuentaAtrasOro from "@/components/CuentaAtrasOro";

// Parte de hoy y rotación de artículos: ISR de 5 minutos.
export const revalidate = 300;

export const metadata = pageMeta(
  "La República del Fútbol: votaciones, quiniela y aficiones",
  "La República del Fútbol es la plataforma de la afición: vota en el Parlamento, juega la quiniela, juzga polémicas y defiende a tu equipo. Primera y Segunda División.",
  "/"
);

const sections = [
  { href: "/parlamento", title: "Parlamento", desc: "Vota las grandes decisiones del fútbol español." },
  { href: "/tribunal-supremo", title: "Tribunal Supremo", desc: "Juzga polémicas, fichajes y entrenadores." },
  { href: "/multiverso", title: "Multiverso", desc: "La historia alternativa del fútbol, decidida por tus votos." },
  { href: "/bolsa-del-futbol", title: "Bolsa del Fútbol", desc: "Índice República calculado con datos reales. Sin dinero real." },
  { href: "/guerra-de-aficiones", title: "Guerra de Aficiones", desc: "El ranking real de hinchadas, voto a voto." },
  { href: "/laboratorio", title: "Laboratorio", desc: "Juegos, trivias y desafíos para demostrar lo que sabes." },
];

const juegos = [
  { href: "/quiniela", title: "Quiniela semanal", desc: "1, X o 2 en los próximos partidos reales de Primera y Segunda. Tres puntos por acierto y clasificación de la jornada." },
  { href: "/predicciones", title: "Predicciones", desc: "Apuesta puntos virtuales al ganador y a los goles. Si aciertas recibes el doble. Sin dinero real." },
  { href: "/ranking", title: "Ranking de Ciudadanos", desc: "Vota, comenta y acierta para subir de Ciudadano a Presidente de la República." },
];

export default async function Home() {
  const [{ primera, segunda }, articles] = await Promise.all([getLeagues(), getArticulosVigentes()]);
  const ticker = [primera, segunda].flatMap((l) => (l ? indexTable(l.table) : []));
  return (
    <>
      {/* Ticker del Índice República (datos reales) */}
      {ticker.length > 0 && (
        <div className="overflow-hidden border-b border-[#2a2a30] bg-[#08080a] py-2" aria-label="Índice República de los equipos en cabeza de Primera y Segunda">
          <div className="ticker-track flex w-max gap-10 whitespace-nowrap text-sm">
            {[...ticker, ...ticker].map((m, i) => (
              <span key={i} className="inline-flex items-center gap-2 text-stone-300">
                <TeamBadge name={m.team} badge={m.badge} size={20} />
                {m.team} <strong className="text-white">{m.index.toLocaleString("es-ES")}</strong>{" "}
                <span className={m.formPoints >= 0 ? "text-green-400" : "text-red-400"}>{m.formPoints >= 0 ? "▲" : "▼"} {m.formPoints > 0 ? "+" : ""}{m.formPoints}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Hero: en 5 segundos, qué hacer aquí */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#d4af3730,transparent_55%),radial-gradient(ellipse_at_bottom,#8b1e1e40,transparent_60%)]" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-8 text-center sm:px-6 sm:pb-12 sm:pt-20">
          <p className="rise text-xs font-bold uppercase tracking-[0.35em] text-[#f0d98c]">Primera · Segunda · La afición decide</p>
          <h1 className="rise mx-auto mt-5 max-w-5xl font-[family-name:var(--font-display)] text-4xl font-bold uppercase leading-[1.02] sm:text-7xl">
            El fútbol pertenece a <span className="gold-text">quienes lo sienten</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-stone-200 sm:mt-6 sm:text-lg">
            Aquí no miras el fútbol: <strong className="text-white">lo decides tú</strong>. Vota, acierta la quiniela y hazte ciudadano en menos de un minuto.
          </p>
          {/* Votación destacada en el primer pantallazo: votar sin scroll */}
          <div className="mx-auto mt-7 max-w-2xl text-left">
            <VoteCard poll={featuredPoll} kicker="Parlamento · El debate de hoy" />
          </div>
          <div className="mx-auto mt-9 hidden max-w-5xl gap-4 text-left sm:grid sm:grid-cols-3">
            {[
              { n:"1", href:"/parlamento", t:"Vota ahora", d:"Sin registro para elegir: tu voto cuenta al crear tu cuenta gratis.", c:"Votar →", gold:true },
              { n:"2", href:"/quiniela", t:"Haz la quiniela", d:"1, X o 2 en partidos reales. Con cuenta, entras en la clasificación.", c:"Jugar la quiniela →", gold:false },
              { n:"3", href:"/cuenta", t:"Suma puntos y sube en el ranking", d:"Cada voto y cada acierto suma. Cuenta gratis en 10 segundos.", c:"Crear mi cuenta →", gold:false },
            ].map(a=>(
              <Link key={a.href} href={a.href} className={`card group p-6 ${a.gold?"border-2 border-[#d4af37] bg-[#d4af37]/10":"border-[#d4af37]/30"}`}>
                <span className="gold-text font-[family-name:var(--font-display)] text-4xl font-bold" aria-hidden="true">{a.n}</span>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold uppercase group-hover:text-[#f0d98c]">{a.t}</h2>
                <p className="mt-2 leading-relaxed text-stone-300">{a.d}</p>
                <span className="mt-4 inline-flex min-h-11 items-center font-bold text-[#f0d98c]">{a.c}</span>
              </Link>
            ))}
          </div>
          <nav aria-label="Acceso rápido" className="mt-7 flex flex-wrap justify-center gap-2 text-sm font-semibold">
            {[["/resultados","Resultados"],["/calendario","Calendario"],["/guerra-de-aficiones","Guerra de Aficiones"],["/ranking","Ranking"],["/articulos","Artículos"],["/premium","Ciudadano de Oro"]].map(([h,t])=>(
              <Link key={h} href={h} className="inline-flex min-h-11 items-center rounded-full border border-[#2a2a30] bg-black/30 px-4 py-2 text-stone-200 transition hover:border-[#d4af37] hover:text-[#f0d98c]">{t}</Link>
            ))}
          </nav>
          <p className="mt-5 text-xs uppercase tracking-widest text-stone-500">Gratis · Votaciones reales · Datos reales de Primera y Segunda · Sin dinero real</p>
        </div>
      </section>

      <CuentaAtrasOro />

      <RetencionDiaria />

      {/* El parte de hoy (datos reales) */}
      <ParteRepublica articles={articles} />

      {/* Secciones */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6" aria-labelledby="secciones">
        <h2 id="secciones" className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">Las instituciones de la República</h2>
        <div className="gold-line mt-4 max-w-md" aria-hidden="true" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((s) => (
            <Link key={s.href} href={s.href} className="card group p-6">
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold uppercase group-hover:text-[#f0d98c]">{s.title}</h3>
              <p className="mt-2 text-stone-300">{s.desc}</p>
              <span className="mt-4 inline-block font-semibold text-[#f0d98c]">Entrar →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Juegos con puntos */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6" aria-labelledby="juegos">
        <h2 id="juegos" className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">Juega y suma puntos</h2>
        <div className="gold-line mt-4 max-w-md" aria-hidden="true" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {juegos.map((s) => (
            <Link key={s.href} href={s.href} className="card group border-[#d4af37]/30 p-6">
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold uppercase group-hover:text-[#f0d98c]">{s.title}</h3>
              <p className="mt-2 text-stone-300">{s.desc}</p>
              <span className="mt-4 inline-block font-semibold text-[#f0d98c]">Jugar →</span>
            </Link>
          ))}
        </div>
      </section>

      <AdSlot />

      {/* Polémica de la semana (la votación destacada va en el hero) */}
      <section className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
        <VerdictSummary />
      </section>

      {/* Ciudadano de Oro + votación exclusiva (resultado público) */}
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-2" aria-labelledby="oro-portada">
        <div className="card border-2 border-[#d4af37] bg-gradient-to-br from-[#d4af37]/15 via-[#141417] to-[#8b1e1e]/20 p-6">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#f0d98c]">◆ Premium · Empieza el 4 de enero</p>
          <h2 id="oro-portada" className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
            Hazte <span className="gold-text">Ciudadano de Oro</span>
          </h2>
          <p className="mt-3 leading-relaxed text-stone-200">
            Puntos dobles en todo, Cámara Alta exclusiva, artículos 12 horas antes, sin anuncios,
            liga privada y tarjeta dorada. Por 4,99 €/mes, sin permanencia.
          </p>
          <Link href="/premium" className="btn-gold mt-5 inline-flex min-h-12 items-center rounded-full px-7 text-lg">
            Quiero ser de Oro →
          </Link>
          <p className="mt-3 text-sm text-stone-400">
            Ahora no se cobra nada: apúntate a la lista de espera y entra el primer día.
          </p>
        </div>
        <VoteCard poll={premiumPoll} kicker="◆ Votación exclusiva Ciudadano de Oro" />
      </section>

      {/* Duelo en directo + calendario y tarjeta */}
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-5">
        <div className="card border-[#d4af37]/30 p-6 lg:col-span-3">
          <DueloAficiones mini />
        </div>
        <div className="grid gap-6 lg:col-span-2">
          <Link href="/calendario" className="card group p-6">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold uppercase group-hover:text-[#f0d98c]">Calendario de la jornada</h2>
            <p className="mt-2 text-stone-300">Próximos partidos por día, últimos resultados y cuenta atrás al siguiente encuentro.</p>
            <span className="mt-4 inline-block font-semibold text-[#f0d98c]">Ver el calendario →</span>
          </Link>
          <Link href="/tarjeta" className="card group p-6">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold uppercase group-hover:text-[#f0d98c]">Tu tarjeta de ciudadano</h2>
            <p className="mt-2 text-stone-300">Tu alias, tu equipo, tu nivel y tus insignias en una imagen para compartir.</p>
            <span className="mt-4 inline-block font-semibold text-[#f0d98c]">Crear mi tarjeta →</span>
          </Link>
        </div>
      </section>

      {/* Datos reales de Primera */}
      {primera && (
        <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6" aria-labelledby="primera-real">
          <div className="card p-6">
            <h2 id="primera-real" className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Primera División {primera.season} · Datos reales</h2>
            <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {primera.table.slice(0, 5).map((r) => (
                <li key={r.rank} className="rounded-xl border border-[#2a2a30] px-4 py-3">
                  <p className="flex items-center gap-2"><strong className="gold-text">{r.rank}</strong>
                    <TeamBadge name={r.team} badge={r.badge} size={28} />
                    <span className="font-medium">{r.team}</span></p>
                  <p className="mt-1 text-sm text-stone-400">{r.points} pts · {r.played} partidos</p>
                </li>
              ))}
            </ol>
            <Link href="/resultados" className="mt-5 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">Resultados y próximos partidos de Primera y Segunda →</Link>
          </div>
        </section>
      )}

      {/* Ranking + actualidad */}
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-5">
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Ranking de aficiones</h2>
          <FanRankingMini />
        </div>
        <div className="lg:col-span-3">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Artículos de la redacción</h2>
          <p className="text-xs uppercase tracking-widest text-stone-500">Cultura e historia del fútbol español</p>
          <div className="mt-5 grid gap-5">
            {articles.slice(0, 3).map((a) => (
              <article key={a.slug} className="card p-6">
                <p className="text-xs font-bold uppercase tracking-[0.2em]">
                  <Link href={`/articulos/categoria/${categoryOf(a).slug}`} className="inline-flex min-h-11 items-center text-[#f0d98c] underline-offset-4 hover:underline">{categoryOf(a).label}</Link>
                  <span className="text-stone-400"> · {readingMinutes(a)} min de lectura</span>
                </p>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">
                  <Link href={`/articulos/${a.slug}`} className="hover:text-[#f0d98c]">{a.title}</Link>
                </h3>
                <p className="mt-2 leading-relaxed text-stone-300">{a.description}</p>
                <Link href={`/articulos/${a.slug}`} className="mt-3 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">Leer el artículo →</Link>
              </article>
            ))}
          </div>
          <Link href="/articulos" className="mt-5 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">Ver todos los artículos →</Link>
        </div>
      </section>

      {/* Contacto (cierre de la portada) */}
      <section className="mx-auto max-w-7xl px-4 pb-4 pt-6 sm:px-6" aria-labelledby="contacto">
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <div>
            <h2 id="contacto" className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">Contacto</h2>
            <div className="gold-line mt-4 max-w-md" aria-hidden="true" />
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-stone-300">
              La República la hace su afición: propón una votación, señala una corrección o cuéntanos tu idea.
              Escríbenos aquí mismo o desde la <Link href="/contacto" className="text-[#f0d98c] underline">página de contacto</Link>.
            </p>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
