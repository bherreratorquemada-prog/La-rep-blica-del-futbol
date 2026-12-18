import Link from "next/link";
import SectionHero from "@/components/SectionHero";
import PremiumGate from "@/components/PremiumGate";
import { camaraAlta } from "@/lib/camaraAlta";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Cámara Alta: análisis exclusivos Ciudadano de Oro",
  "La sección exclusiva de La República del Fútbol: análisis y debate solo para Ciudadanos de Oro. Quien no es premium ve los temas; el texto es para la Cámara.",
  "/camara-alta"
);

export default function CamaraAltaPage() {
  return (
    <>
      <SectionHero
        kicker="◆ Exclusivo Ciudadano de Oro"
        title="Cámara Alta"
        lead="Análisis y debate sin ruido, solo para Ciudadanos de Oro. Aquí ves los temas de la Cámara; el texto completo se lee dentro, con la suscripción activa."
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-5 md:grid-cols-3">
          {camaraAlta.map((pieza) => (
            <article
              key={pieza.slug}
              className="card flex flex-col border-[#d4af37]/40 p-6"
            >
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">
                ◆ {pieza.tema} · {pieza.minutos} min
              </p>
              <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-semibold leading-snug">
                {pieza.titulo}
              </h2>
              <p className="mt-3 flex-1 leading-relaxed text-stone-300">{pieza.resumen}</p>
              <Link
                href={`/camara-alta/${pieza.slug}`}
                className="mt-4 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]"
              >
                Entrar en la Cámara →
              </Link>
            </article>
          ))}
        </div>
        <div className="mt-8">
          <PremiumGate
            titulo="La Cámara Alta abre en enero"
            descripcion="Los análisis exclusivos ya están escritos y esperando. Ciudadano de Oro se activa en enero de 2027 con el dominio propio: apúntate a la lista de espera y entra el primer día."
          />
        </div>
      </section>
    </>
  );
}
