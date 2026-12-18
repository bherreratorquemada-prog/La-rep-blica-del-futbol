import SectionHero from "@/components/SectionHero";
import ContactForm from "@/components/ContactForm";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Contacto",
  "Escribe a La República del Fútbol: propuestas, correcciones y sugerencias para la plataforma de aficionados al fútbol español.",
  "/contacto"
);

export default function Contacto() {
  return (
    <>
      <SectionHero
        kicker="La República escucha"
        title="Contacto"
        lead="¿Una propuesta para el Parlamento, una corrección en un artículo o una idea para la República? Escríbenos con el formulario y te responderemos en el email que nos dejes."
      />
      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Antes de escribir</h2>
          <ul className="mt-4 grid gap-3 leading-relaxed text-stone-300">
            <li>
              <strong className="text-[#f0d98c]">Propuestas y votaciones:</strong> cuéntanos qué debería votar la
              afición en el Parlamento o qué polémica merece juicio en el Tribunal Supremo.
            </li>
            <li>
              <strong className="text-[#f0d98c]">Correcciones:</strong> si un dato de un artículo o de la
              clasificación no cuadra, dinos cuál y lo revisamos.
            </li>
            <li>
              <strong className="text-[#f0d98c]">Correo directo:</strong> también puedes escribirnos a{" "}
              <a href="mailto:republicadelfutbol2026@gmail.com" className="text-[#f0d98c] underline">republicadelfutbol2026@gmail.com</a>.
            </li>
            <li>
              <strong className="text-[#f0d98c]">Tus datos:</strong> solo usamos tu nombre, email y mensaje para
              leer tu correo y responderte, como explica la{" "}
              <a href="/privacidad" className="text-[#f0d98c] underline">política de privacidad</a>.
            </li>
          </ul>
        </div>
        <ContactForm />
      </section>
    </>
  );
}
