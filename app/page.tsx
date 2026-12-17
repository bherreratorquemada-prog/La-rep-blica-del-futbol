import Link from "next/link";
import VoteCard from "@/components/VoteCard";
import AdSlot from "@/components/AdSlot";
import { controversy, fanRanking, featuredPoll, market, news, DEMO } from "@/lib/data";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Inicio: votaciones, polémicas y aficiones del fútbol español",
  "Portada de La República del Fútbol: votación destacada, polémica de la semana, ranking de aficiones y actualidad de Primera y Segunda División.",
  "/"
);

const sections = [
  { href: "/parlamento", title: "Parlamento", desc: "Vota las grandes decisiones del fútbol español." },
  { href: "/tribunal-supremo", title: "Tribunal Supremo", desc: "Juzga polémicas, fichajes y entrenadores." },
  { href: "/multiverso", title: "Multiverso", desc: "La historia alternativa del fútbol, generada con IA." },
  { href: "/bolsa-del-futbol", title: "Bolsa del Fútbol", desc: "Cotizaciones virtuales de jugadores. Sin dinero real." },
  { href: "/guerra-de-aficiones", title: "Guerra de Aficiones", desc: "Rankings y batallas entre hinchadas." },
  { href: "/laboratorio", title: "Laboratorio", desc: "Juegos, trivias y desafíos para demostrar lo que sabes." },
];

export default function Home() {
  return (
    <>
      {/* Ticker de la Bolsa (demo) */}
      <div className="overflow-hidden border-b border-[#2a2a30] bg-[#08080a] py-2" aria-label="Cotizaciones de demostración">
        <div className="ticker-track flex w-max gap-10 whitespace-nowrap text-sm">
          {[...market, ...market].map((m, i) => (
            <span key={i} className="text-stone-300">
              {m.player} <strong className="text-white">{m.price.toFixed(1)}</strong>{" "}
              <span className={m.change >= 0 ? "text-green-400" : "text-red-400"}>{m.change >= 0 ? "▲" : "▼"} {Math.abs(m.change)}%</span>
            </span>
          ))}
        </div>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,#d4af3730,transparent_55%),radial-gradient(ellipse_at_bottom,#8b1e1e40,transparent_60%)]" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-20 text-center sm:px-6">
          <p className="rise text-xs font-bold uppercase tracking-[0.35em] text-[#f0d98c]">Primera · Segunda · La afición decide</p>
          <h1 className="rise mx-auto mt-5 max-w-5xl font-[family-name:var(--font-display)] text-5xl font-bold uppercase leading-[1.02] sm:text-7xl">
            El fútbol pertenece a <span className="gold-text">quienes lo sienten</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-stone-300">
            Votaciones, polémicas, mercado ficticio, guerra de aficiones y juegos. Una república digital donde la afición manda.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link href="/laboratorio" className="btn-gold inline-flex min-h-13 items-center rounded-full px-8 py-3.5 text-lg">Jugar ahora</Link>
            <Link href="/parlamento" className="inline-flex min-h-13 items-center rounded-full border border-[#d4af37] px-8 py-3.5 text-lg font-semibold text-[#f0d98c] transition hover:bg-[#d4af37]/10">Votar en el Parlamento</Link>
          </div>
          <p className="mt-5 text-xs uppercase tracking-widest text-stone-500">{DEMO}: noticias, votos y cotizaciones ficticias</p>
        </div>
      </section>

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

      <AdSlot />

      {/* Votación + polémica */}
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-2">
        <VoteCard poll={featuredPoll} />
        <article className="card border-[#8b1e1e]/60 p-6" style={{ background: "linear-gradient(160deg,#221014,#101013)" }}>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-300">Tribunal Supremo · Demo</p>
          <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">{controversy.title}</h3>
          <p className="mt-3 leading-relaxed text-stone-300">{controversy.body}</p>
          <div className="mt-5" role="img" aria-label={`Veredicto de demostración: ${controversy.guilty}% culpable, ${controversy.innocent}% inocente`}>
            <div className="flex h-4 overflow-hidden rounded-full">
              <div className="bg-[#b91c1c]" style={{ width: `${controversy.guilty}%` }} />
              <div className="bg-[#d4af37]" style={{ width: `${controversy.innocent}%` }} />
            </div>
            <p className="mt-2 flex justify-between text-sm"><span className="text-red-300">Culpable {controversy.guilty}%</span><span className="text-[#f0d98c]">Inocente {controversy.innocent}%</span></p>
          </div>
          <Link href="/tribunal-supremo" className="mt-5 inline-block font-semibold text-[#f0d98c]">Dictar sentencia →</Link>
        </article>
      </section>

      {/* Ranking + actualidad */}
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-5">
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Ranking de aficiones</h2>
          <p className="text-xs uppercase tracking-widest text-stone-500">{DEMO}</p>
          <ol className="mt-5 grid gap-3">
            {fanRanking.map((f, i) => (
              <li key={f.team} className="flex items-center justify-between rounded-xl border border-[#2a2a30] px-4 py-3">
                <span><strong className="gold-text mr-2">{i + 1}</strong>{f.team}</span>
                <span className="text-sm text-stone-300">{f.points.toLocaleString("es-ES")} pts <span className="text-[#f0d98c]">{f.trend}</span></span>
              </li>
            ))}
          </ol>
          <Link href="/guerra-de-aficiones" className="mt-5 inline-block font-semibold text-[#f0d98c]">Ver la guerra completa →</Link>
        </div>
        <div className="lg:col-span-3">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Actualidad de la República</h2>
          <p className="text-xs uppercase tracking-widest text-stone-500">Titulares ficticios de demostración</p>
          <div className="mt-5 grid gap-5">
            {news.map((n) => (
              <article key={n.title} className="card p-6">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">{n.tag} · {n.minutes} min de lectura</p>
                <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">{n.title}</h3>
                <p className="mt-2 leading-relaxed text-stone-300">{n.excerpt}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
