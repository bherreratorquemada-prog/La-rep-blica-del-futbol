import Link from "next/link";
import SectionHero from "@/components/SectionHero";
import PremiumCTA from "@/components/PremiumCTA";
import VoteCard from "@/components/VoteCard";
import { premiumPoll } from "@/lib/polls";
import { PREMIUM } from "@/lib/premium";
import CuentaAtrasOro from "@/components/CuentaAtrasOro";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Ciudadano de Oro: 4,99 €/mes, sin permanencia",
  "Gratis juegas a todo. Por 4,99 €/mes: puntos dobles, sin anuncios, Cámara Alta y artículos 12 horas antes. Hoy no se cobra: lista de espera hasta enero de 2027.",
  "/premium"
);

// Comparativa en una mirada: lo mismo, fila a fila.
const filas: { que: string; gratis: string; oro: string }[] = [
  { que: "Precio", gratis: "0 €, para siempre", oro: "4,99 €/mes, sin permanencia" },
  { que: "Artículos, resultados y calendario", gratis: "✓ Todo", oro: "✓ Todo, artículos 12 h antes" },
  { que: "Votar, quiniela y predicciones", gratis: "✓ Todo", oro: "✓ Todo, con puntos dobles" },
  { que: "Anuncios", gratis: "Con anuncios", oro: "Sin anuncios" },
  { que: "Cámara Alta y votaciones exclusivas", gratis: "—", oro: "✓ Solo de Oro" },
  { que: "Liga privada, insignia y tarjeta dorada", gratis: "—", oro: "✓ Solo de Oro" },
];

const faq: { q: string; a: string }[] = [
  {
    q: "¿Me cobran algo hoy?",
    a: "No. Hoy no se cobra nada a nadie. La suscripción se activa en enero de 2027, con el dominio propio y el pago seguro. Hasta entonces solo puedes apuntarte a la lista de espera, sin compromiso.",
  },
  {
    q: "¿Cuánto cuesta exactamente?",
    a: "4,99 € al mes, impuestos incluidos. Sin permanencia y sin letra pequeña: ese es todo el precio.",
  },
  {
    q: "¿Cómo cancelo?",
    a: "Cuando quieras, desde tu cuenta, en un toque. No hay permanencia ni penalización: sigues siendo Ciudadano de Oro hasta que acabe el mes ya pagado y después vuelves al plan gratuito, conservando tu cuenta, tus puntos y tus comentarios.",
  },
  {
    q: "¿Cómo se paga? ¿Es seguro?",
    a: "El pago lo procesará Stripe. La República nunca ve ni guarda los datos de tu tarjeta: solo recibimos la confirmación para activar tus ventajas.",
  },
  {
    q: "¿Los puntos valen dinero?",
    a: "No. Los puntos y el saldo de predicciones son de juego, sin valor monetario: no se compran, no se venden y no se canjean por dinero. La suscripción paga ventajas dentro de la web.",
  },
];

export default function PremiumPage() {
  return (
    <>
      <SectionHero
        kicker="◆ La suscripción de la República"
        title="Ciudadano de Oro"
        lead="Gratis juegas a todo. De Oro ganas el doble, entras antes y sin anuncios. 4,99 € al mes, sin permanencia."
      />
      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <p
          className="rounded-2xl border border-[#d4af37]/60 bg-[#d4af37]/10 p-5 text-center leading-relaxed text-stone-100"
          role="note"
        >
          <strong className="text-[#f0d98c]">Hoy no se cobra nada.</strong> Ciudadano de Oro se
          activa en {PREMIUM.activacion}. Apúntate a la lista de espera y te avisamos; sin pago
          ahora y sin compromiso.
        </p>

        <div className="mt-6">
          <CuentaAtrasOro compacta />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <article className="card p-6" aria-labelledby="plan-gratis">
            <h2 id="plan-gratis" className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
              Ciudadano
            </h2>
            <p className="mt-2 text-3xl font-bold text-stone-100">
              0 € <span className="text-base font-medium text-stone-400">para siempre</span>
            </p>
            <p className="mt-4 leading-relaxed text-stone-300">
              Todo el fútbol: artículos, resultados, calendario, votos, quiniela, predicciones,
              comentarios y ranking. Con anuncios cuando se activen.
            </p>
            <Link href="/cuenta" className="mt-6 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">
              Crear cuenta gratuita →
            </Link>
          </article>

          <article
            className="card border-2 border-[#d4af37] bg-gradient-to-br from-[#d4af37]/15 via-[#141417] to-[#8b1e1e]/20 p-6 shadow-[0_0_50px_rgba(212,175,55,0.2)]"
            aria-labelledby="plan-oro"
          >
            <h2 id="plan-oro" className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
              <span className="gold-text">Ciudadano de Oro</span>
            </h2>
            <p className="mt-2 text-3xl font-bold text-white">
              {PREMIUM.precio}
              <span className="text-base font-medium text-stone-300"> / {PREMIUM.periodo} · sin permanencia</span>
            </p>
            <ul className="mt-4 grid gap-2 leading-relaxed text-stone-200">
              <li>◆ <strong>Puntos dobles</strong> en votos, quiniela y predicciones</li>
              <li>◆ <strong>Sin anuncios</strong> en toda la web</li>
              <li>◆ <strong>Cámara Alta</strong> exclusiva y artículos <strong>12 h antes</strong></li>
              <li>◆ Liga privada, votaciones exclusivas, insignia y tarjeta dorada</li>
              <li>◆ Cancela cuando quieras, en un toque</li>
            </ul>
            <div className="mt-6">
              <PremiumCTA />
            </div>
          </article>
        </div>

        <section className="card mt-8 overflow-x-auto p-6" aria-labelledby="comparativa">
          <h2 id="comparativa" className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
            Gratis frente a Oro, en una mirada
          </h2>
          <table className="mt-4 w-full min-w-[520px] text-left leading-relaxed">
            <thead>
              <tr className="border-b border-[#2a2a30] text-stone-400">
                <th scope="col" className="py-2 pr-4 font-semibold">Qué incluye</th>
                <th scope="col" className="py-2 pr-4 font-semibold">Ciudadano · 0 €</th>
                <th scope="col" className="py-2 font-semibold text-[#f0d98c]">De Oro · 4,99 €/mes</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr key={f.que} className="border-b border-[#2a2a30]/60 last:border-0">
                  <th scope="row" className="py-2.5 pr-4 font-medium text-stone-100">{f.que}</th>
                  <td className="py-2.5 pr-4 text-stone-300">{f.gratis}</td>
                  <td className="py-2.5 text-stone-100">{f.oro}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-sm leading-relaxed text-stone-400">
            Al activarse habrá además sorteo mensual entre Ciudadanos de Oro y encuesta mensual
            para elegir mejoras de la web, con bases publicadas antes de celebrarse.
          </p>
        </section>

        <section className="card mt-8 p-6" aria-labelledby="faq-premium">
          <h2 id="faq-premium" className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
            Lo importante, sin letra pequeña
          </h2>
          <div className="mt-4 grid gap-4">
            {faq.map((f) => (
              <div key={f.q} className="border-b border-[#2a2a30]/60 pb-4 last:border-0 last:pb-0">
                <h3 className="font-semibold text-stone-100">{f.q}</h3>
                <p className="mt-1 leading-relaxed text-stone-300">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-8">
          <VoteCard poll={premiumPoll} kicker="◆ Votación exclusiva Ciudadano de Oro" />
        </div>
      </section>
    </>
  );
}
