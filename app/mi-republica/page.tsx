import SectionHero from "@/components/SectionHero";
import ContactForm from "@/components/ContactForm";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Mi República: tu perfil de aficionado", "Tu perfil, insignias y reputación en La República del Fútbol. Cuentas próximamente.", "/mi-republica");

export default function MiRepublica() {
  return (
    <>
      <SectionHero kicker="Tu territorio" title="Mi República" lead="Tu perfil de ciudadano futbolístico: equipo, insignias, reputación y cartera virtual. Las cuentas llegan pronto; esto es una vista previa de demostración." />
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <article className="card p-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">Perfil demo</p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold">Ciudadana de la República</h2>
          <dl className="mt-6 grid grid-cols-3 gap-4 text-center">
            <div className="rounded-xl border border-[#2a2a30] p-4"><dt className="text-xs uppercase tracking-wider text-stone-400">Votos</dt><dd className="mt-1 text-2xl font-bold text-[#f0d98c]">128</dd></div>
            <div className="rounded-xl border border-[#2a2a30] p-4"><dt className="text-xs uppercase tracking-wider text-stone-400">Insignias</dt><dd className="mt-1 text-2xl font-bold text-[#f0d98c]">7</dd></div>
            <div className="rounded-xl border border-[#2a2a30] p-4"><dt className="text-xs uppercase tracking-wider text-stone-400">Reputación</dt><dd className="mt-1 text-2xl font-bold text-[#f0d98c]">4,9</dd></div>
          </dl>
          <p className="mt-5 leading-relaxed text-stone-300">
            El registro y el inicio de sesión están en preparación (arquitectura lista para Supabase). Aún no pedimos contraseñas ni datos personales.
            Los planes de suscripción, si llegan, se anunciarán con sus condiciones completas antes de cobrar nada.
          </p>
        </article>
        <ContactForm />
      </section>
    </>
  );
}
