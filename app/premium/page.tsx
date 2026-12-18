import Link from "next/link";
import SectionHero from "@/components/SectionHero";
import PremiumCTA from "@/components/PremiumCTA";
import VoteCard from "@/components/VoteCard";
import { premiumPoll } from "@/lib/polls";
import { PREMIUM } from "@/lib/premium";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Ciudadano de Oro: la suscripción premium de la República",
  "Puntos dobles, Cámara Alta exclusiva, artículos 12 horas antes, sin anuncios, liga privada y tarjeta dorada por 4,99 €/mes. Se activa en enero de 2027.",
  "/premium"
);

const gratis = [
  "Artículos, resultados y calendario completos",
  "Votar en Parlamento, Tribunal y Guerra de Aficiones",
  "Quiniela semanal y predicciones con saldo básico",
  "Comentarios y Ranking de Ciudadanos",
  "Tarjeta de ciudadano para compartir",
  "Con anuncios (cuando se activen)",
];

const oro = [
  "Puntos dobles en todo: votos, comentarios, quiniela y predicciones",
  "Cámara Alta: análisis exclusivos solo para Ciudadanos de Oro",
  "Artículos nuevos 12 horas antes que nadie",
  "Sin anuncios en toda la web",
  "Estadísticas reales y comodín en la quiniela",
  "Preguntas Oro con premio triple y recarga semanal de saldo",
  "Liga privada de Ciudadanos de Oro en el ranking",
  "Votaciones exclusivas cuyo resultado se publica en portada",
  "Insignia dorada y nombre en oro en comentarios y ranking",
  "Tarjeta dorada exclusiva, marco de perfil e insignias Oro",
  "Al activarse: sorteo mensual entre premium y encuesta mensual para elegir mejoras de la web",
];

const faq: { q: string; a: string }[] = [
  {
    q: "¿Cuándo puedo suscribirme?",
    a: "La suscripción se activa en enero de 2027, junto con el dominio propio de la República y la pasarela de pago segura. Hasta entonces no se cobra nada: puedes apuntarte a la lista de espera y te avisaremos en cuanto abra.",
  },
  {
    q: "¿Cuánto cuesta y hay permanencia?",
    a: "4,99 € al mes, impuestos incluidos, sin permanencia. Se renueva automáticamente cada mes y puedes cancelar cuando quieras desde tu cuenta; seguirás siendo Ciudadano de Oro hasta el final del periodo ya pagado.",
  },
  {
    q: "¿Cómo se paga? ¿Es seguro?",
    a: "El pago lo procesará Stripe, la pasarela que usan millones de negocios. La República nunca ve ni guarda los datos de tu tarjeta: solo recibimos la confirmación de la suscripción para activar tus ventajas.",
  },
  {
    q: "¿Los puntos de juego valen dinero?",
    a: "No. Los puntos de ciudadano y el saldo de predicciones son puntos de juego sin valor monetario: no se pueden comprar, vender ni canjear por dinero ni premios. La suscripción paga ventajas dentro de la web, no puntos convertibles.",
  },
  {
    q: "¿Qué pasa si cancelo?",
    a: "Vuelves al plan gratuito al terminar el periodo pagado. Conservas tu cuenta, tus puntos, tu quiniela y tus comentarios; pierdes las ventajas Oro (puntos dobles, Cámara Alta, sin anuncios, liga privada y tarjeta dorada).",
  },
  {
    q: "¿Puedo pedir un reembolso?",
    a: "Al tratarse de contenido y servicios digitales de acceso inmediato, al suscribirte aceptas que el servicio empiece al momento. Si algo falla por nuestra parte, escríbenos desde contacto y lo resolvemos; tus derechos como consumidor en España y la UE quedan intactos.",
  },
];

export default function PremiumPage() {
  return (
    <>
      <SectionHero
        kicker="◆ La suscripción de la República"
        title="Ciudadano de Oro"
        lead="El plan gratuito juega. El Ciudadano de Oro gana el doble, entra antes y se le ve. Todo por 4,99 € al mes, menos que un café y una tostada."
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <article className="card p-6" aria-labelledby="plan-gratis">
            <h2 id="plan-gratis" className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
              Ciudadano
            </h2>
            <p className="mt-2 text-2xl font-bold text-stone-200">
              0 € <span className="text-base font-medium text-stone-400">para siempre</span>
            </p>
            <ul className="mt-5 grid gap-2.5 leading-relaxed text-stone-300">
              {gratis.map((b) => (
                <li key={b} className="flex gap-2">
                  <span aria-hidden="true" className="text-[#f0d98c]">✓</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <Link href="/cuenta" className="mt-6 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">
              Crear cuenta gratuita →
            </Link>
          </article>

          <article
            className="card border-2 border-[#d4af37] bg-gradient-to-br from-[#d4af37]/15 via-[#141417] to-[#8b1e1e]/20 p-6 shadow-[0_0_50px_rgba(212,175,55,0.2)]"
            aria-labelledby="plan-oro"
          >
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#f0d98c]">
              ◆ El que apetece
            </p>
            <h2 id="plan-oro" className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
              <span className="gold-text">Ciudadano de Oro</span>
            </h2>
            <p className="mt-2 text-2xl font-bold text-white">
              {PREMIUM.precio} <span className="text-base font-medium text-stone-300">/ {PREMIUM.periodo} · sin permanencia</span>
            </p>
            <ul className="mt-5 grid gap-2.5 leading-relaxed text-stone-200">
              {oro.map((b) => (
                <li key={b} className="flex gap-2">
                  <span aria-hidden="true" className="text-[#f0d98c]">◆</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <PremiumCTA />
            </div>
          </article>
        </div>

        <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
          <VoteCard poll={premiumPoll} kicker="◆ Votación exclusiva Ciudadano de Oro" />
          <section className="card p-6" aria-labelledby="faq-premium">
            <h2 id="faq-premium" className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
              Preguntas frecuentes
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
        </div>
      </section>
    </>
  );
}
