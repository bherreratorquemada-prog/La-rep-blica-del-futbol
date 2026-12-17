import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Términos y condiciones", "Condiciones de uso de La República del Fútbol: votaciones, juegos, comunidad y futuras suscripciones.", "/terminos");

export default function Terminos() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold uppercase">Términos y condiciones</h1>
      <p className="mt-3 text-sm text-stone-400">Última actualización: diciembre de 2026.</p>
      <div className="prose-legal mt-6">
        <h2>1. Qué es La República del Fútbol</h2>
        <p>Una plataforma de entretenimiento para aficionados al fútbol español: votaciones, debates, mercado ficticio, rankings y juegos. Es un proyecto independiente, sin afiliación con clubes, ligas ni federaciones. Los contenidos marcados como «demo» o «ficticios» no son información deportiva real.</p>
        <h2>2. Uso de la web</h2>
        <ul>
          <li>Usa la web de forma lícita y respetuosa con el resto de la afición.</li>
          <li>Prohibido: suplantar a otras personas, automatizar votos o clics, manipular rankings, intentar acceder a datos ajenos o dañar el servicio.</li>
          <li>Podemos suspender el acceso de quien incumpla estas normas.</li>
        </ul>
        <h2>3. Cuentas de usuario</h2>
        <p>Actualmente no hay registro ni inicio de sesión. Cuando se activen, serás responsable de la confidencialidad de tus credenciales y de la actividad de tu cuenta, y estas condiciones se actualizarán antes de su lanzamiento.</p>
        <h2>4. Juegos y moneda virtual</h2>
        <p>La Bolsa del Fútbol y el resto de juegos usan moneda y puntos virtuales sin valor económico. No son apuestas ni productos financieros, y no pueden canjearse por dinero.</p>
        <h2>5. Suscripciones</h2>
        <p>Actualmente no existen planes de pago ni suscripciones. Si en el futuro se ofrecen, antes de contratar verás precio, duración, renovación, cancelación y reembolsos con total claridad, conforme a la normativa española y europea de consumidores.</p>
        <h2>6. Propiedad intelectual</h2>
        <p>La marca, el diseño y los contenidos propios de La República del Fútbol pertenecen a su titular. No utilizamos escudos ni marcas de clubes. Si publicas contenido en la comunidad, nos cedes una licencia no exclusiva para mostrarlo en la plataforma.</p>
        <h2>7. Publicidad</h2>
        <p>La web puede mostrar publicidad de terceros (por ejemplo, Google AdSense) solo con tu consentimiento de cookies cuando sea necesario. Nunca te pediremos que hagas clic en anuncios.</p>
        <h2>8. Responsabilidad</h2>
        <p>Trabajamos para que la web funcione bien, pero no garantizamos disponibilidad ininterrumpida. Los contenidos de entretenimiento y demostración no constituyen asesoramiento de ningún tipo.</p>
        <h2>9. Cambios y ley aplicable</h2>
        <p>Podemos actualizar estas condiciones; los cambios relevantes se anunciarán en la web. Se aplica la legislación española.</p>
      </div>
    </section>
  );
}
