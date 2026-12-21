import SectionHero from "@/components/SectionHero";
import AccountForm from "@/components/AccountForm";
import { pageMeta } from "@/lib/site";

export const metadata = {
  ...pageMeta(
    "Tu cuenta",
    "Crea tu cuenta gratuita en La República del Fútbol: perfil sincronizado entre dispositivos y comentarios en los artículos.",
    "/cuenta"
  ),
  robots: { index: false, follow: true },
};

export default function Cuenta() {
  return (
    <>
      <SectionHero
        kicker="Ciudadanía futbolística"
        title="Tu cuenta"
        lead="Con una cuenta gratuita, tu alias y tu equipo favorito te acompañan en cualquier dispositivo y puedes comentar en los artículos de la redacción."
      />
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <AccountForm />
        <div className="card p-6">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Qué te da la cuenta</h2>
          <ul className="mt-4 grid gap-3 leading-relaxed text-stone-300">
            <li>
              <strong className="text-[#f0d98c]">Perfil sincronizado:</strong> tu alias y tu equipo favorito se
              guardan en tu cuenta y aparecen igual en el móvil y en el ordenador.
            </li>
            <li>
              <strong className="text-[#f0d98c]">Comentarios:</strong> opina en cada artículo con tu alias y
              borra tus comentarios cuando quieras.
            </li>
            <li>
              <strong className="text-[#f0d98c]">Para interactuar:</strong> votar e interactuar en la web
              requiere tu cuenta gratuita con correo y contraseña.
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
