import Link from "next/link";
import SectionHero from "@/components/SectionHero";
import TarjetaCiudadano from "@/components/TarjetaCiudadano";
import { pageMeta } from "@/lib/site";

export const metadata = {
  ...pageMeta(
    "Tu tarjeta de ciudadano para compartir",
    "Genera tu tarjeta de ciudadano de La República del Fútbol con tu alias, tu equipo, tu nivel y tus insignias, y compártela en WhatsApp o Instagram.",
    "/tarjeta"
  ),
  robots: { index: false, follow: true },
};

export default function Tarjeta() {
  return (
    <>
      <SectionHero
        kicker="Para compartir"
        title="Tarjeta de ciudadano"
        lead="Tu carné de la República en una imagen: alias, equipo, nivel e insignias. Descárgala o compártela directamente desde tu móvil."
      />
      <section className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <TarjetaCiudadano />
        <div className="card p-6">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Hazla tuya</h2>
          <p className="mt-3 leading-relaxed text-stone-300">
            La tarjeta usa tu perfil real: si completas tu alias y tu equipo favorito, votas, comentas y
            aciertas en la quiniela y las predicciones, tu nivel y tus insignias crecerán en la imagen.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/mi-republica" className="btn-gold inline-flex min-h-12 items-center rounded-full px-6">
              Mi República →
            </Link>
            <Link
              href="/ranking"
              className="inline-flex min-h-12 items-center rounded-full border border-[#d4af37] px-6 font-semibold text-[#f0d98c] transition hover:bg-[#d4af37]/10"
            >
              Ranking de Ciudadanos
            </Link>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-stone-400">
            La imagen se genera en tu dispositivo y solo se comparte si tú pulsas compartir. Los escudos
            pertenecen a sus respectivos clubes.
          </p>
        </div>
      </section>
    </>
  );
}
