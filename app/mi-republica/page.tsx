import SectionHero from "@/components/SectionHero";
import ProfileCard from "@/components/ProfileCard";
import ContactForm from "@/components/ContactForm";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Mi República: tu perfil de aficionado",
  "Tu alias, tu equipo favorito y tus insignias según tu actividad real en La República del Fútbol, guardado en tu dispositivo.",
  "/mi-republica"
);

export default function MiRepublica() {
  return (
    <>
      <SectionHero kicker="Tu territorio" title="Mi República" lead="Tu perfil de ciudadano futbolístico: alias, equipo favorito e insignias que se desbloquean con tu actividad real en la República. Sin cuentas ni contraseñas: todo se guarda en tu dispositivo." />
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <ProfileCard />
        <ContactForm />
      </section>
    </>
  );
}
