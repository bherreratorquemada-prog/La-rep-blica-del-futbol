import SectionHero from "@/components/SectionHero";
import ProfileCard from "@/components/ProfileCard";
import TarjetaCiudadano from "@/components/TarjetaCiudadano";
import Link from "next/link";
import RetencionDiaria from "@/components/RetencionDiaria";
import { pageMeta } from "@/lib/site";

export const metadata = {
  ...pageMeta(
    "Mi República: tu perfil de aficionado",
    "Tu alias, tu equipo favorito y tus insignias según tu actividad real en La República del Fútbol, sincronizado con tu cuenta o guardado en tu dispositivo.",
    "/mi-republica"
  ),
  robots: { index: false, follow: true },
};

export default function MiRepublica() {
  return (
    <>
      <SectionHero kicker="Tu territorio" title="Mi República" lead="Tu perfil de ciudadano futbolístico: alias, equipo favorito e insignias que se desbloquean con tu actividad real en la República. Con cuenta gratuita, tu perfil se sincroniza entre dispositivos." />
      <RetencionDiaria />
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <ProfileCard />
        <TarjetaCiudadano />
        <div className="card p-6">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Habla con la República</h2>
          <p className="mt-3 leading-relaxed text-stone-300">
            ¿Una propuesta, una corrección o una idea para la plataforma? El buzón de la casa está en la
            página de contacto.
          </p>
          <Link href="/contacto" className="btn-gold mt-5 inline-flex min-h-12 items-center rounded-full px-6">
            Ir a contacto →
          </Link>
        </div>
      </section>
    </>
  );
}
