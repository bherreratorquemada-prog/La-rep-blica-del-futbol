import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Términos y condiciones", "Condiciones de uso de La República del Fútbol: votaciones, juegos, comunidad y futuras suscripciones.", "/terminos");

export default function Terminos() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold uppercase">Términos y condiciones</h1>
      <p className="mt-3 text-sm text-stone-400">Última actualización: diciembre de 2026.</p>
      <div className="prose-legal mt-6">
        <h2>1. Qué es La República del Fútbol</h2>
        <p>Una plataforma de entretenimiento para aficionados al fútbol español: votaciones, debates, un índice de juego calculado con datos reales, rankings de aficiones y juegos. Es un proyecto independiente, sin afiliación con clubes, ligas ni federaciones. Los datos deportivos proceden de Football Charts (football-charts.com) o, si esa fuente falla, de TheSportsDB; los escenarios del Multiverso son un juego de historia alternativa.</p>
        <h2>2. Uso de la web</h2>
        <ul>
          <li>Usa la web de forma lícita y respetuosa con el resto de la afición.</li>
          <li>Prohibido: suplantar a otras personas, automatizar votos o clics, manipular rankings, intentar acceder a datos ajenos o dañar el servicio.</li>
          <li>Podemos suspender el acceso de quien incumpla estas normas.</li>
        </ul>
        <h2>3. Cuentas de usuario</h2>
        <p>El registro es opcional y gratuito: con correo y contraseña (con confirmación por correo) tu alias y tu equipo favorito se sincronizan entre dispositivos y puedes comentar en los artículos. Sin cuenta, tu perfil de Mi República se guarda solo en tu navegador. Eres responsable de custodiar tu contraseña y de la actividad de tu cuenta; puedes borrar tus comentarios y pedir la supresión de tu cuenta cuando quieras. Los comentarios deben ser respetuosos: nada de insultos, acoso, spam ni contenido ilícito; podemos retirar comentarios o cuentas que incumplan estas normas. Debes tener al menos 14 años para registrarte.</p>
        <h2>4. Juegos, quiniela, predicciones e Índice República</h2>
        <p>La Bolsa del Fútbol muestra un índice de juego calculado con datos reales de la clasificación. La quiniela semanal puntúa tus pronósticos 1X2 con los resultados reales (3 puntos por acierto), las predicciones usan un saldo de puntos virtuales (si aciertas recibes el doble de lo apostado; si fallas, lo pierdes) y el Ranking de Ciudadanos suma puntos por tu actividad real en la web (votar, comentar, jugar y acertar), con niveles de Ciudadano a Presidente. Todo ello usa puntos sin valor económico: no son apuestas ni productos financieros, no hay dinero real en juego, los puntos no se pueden comprar ni vender y nada puede canjearse por dinero ni premios. Los resultados y clasificaciones dependen de los datos deportivos de terceros, que pueden contener errores o retrasos.</p>
        <h2>5. Suscripciones</h2>
        <p>Actualmente no existen planes de pago ni suscripciones. Si en el futuro se ofrecen, antes de contratar verás precio, duración, renovación, cancelación y reembolsos con total claridad, conforme a la normativa española y europea de consumidores.</p>
        <h2>6. Propiedad intelectual</h2>
        <p>La marca, el diseño y los contenidos propios de La República del Fútbol pertenecen a su titular. Los escudos de los clubes se muestran vía TheSportsDB con fines informativos y pertenecen a sus respectivos titulares. Si publicas contenido en la comunidad, nos cedes una licencia no exclusiva para mostrarlo en la plataforma.</p>
        <h2>7. Publicidad</h2>
        <p>La web puede mostrar publicidad de terceros (por ejemplo, Google AdSense) solo con tu consentimiento de cookies cuando sea necesario. Nunca te pediremos que hagas clic en anuncios.</p>
        <h2>8. Responsabilidad</h2>
        <p>Trabajamos para que la web funcione bien, pero no garantizamos disponibilidad ininterrumpida. Los contenidos de entretenimiento no constituyen asesoramiento de ningún tipo, y los datos deportivos de terceros pueden contener errores o retrasos.</p>
        <h2>9. Cambios y ley aplicable</h2>
        <p>Podemos actualizar estas condiciones; los cambios relevantes se anunciarán en la web. Se aplica la legislación española.</p>
      </div>
    </section>
  );
}
