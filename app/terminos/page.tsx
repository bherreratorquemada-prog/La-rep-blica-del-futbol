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
        <h2>5. Suscripción Ciudadano de Oro</h2>
        <p>La República ofrece una suscripción premium opcional, «Ciudadano de Oro», por <strong>4,99 € al mes</strong> (impuestos incluidos), que se activará en enero de 2027 con el dominio propio de la web. Hasta su activación no se cobra nada: la lista de espera de la página de planes es gratuita y no genera ningún compromiso de pago.</p>
        <ul>
          <li><strong>Ventajas:</strong> puntos de ciudadano dobles, sección exclusiva Cámara Alta, artículos nuevos 12 horas antes de su apertura pública, navegación sin anuncios, estadísticas y comodín en la quiniela, preguntas de predicción exclusivas con premio triple y recarga semanal de saldo, liga privada en el ranking, votaciones exclusivas, insignia dorada, tarjeta dorada e insignias exclusivas. Al activarse podrán añadirse sorteo mensual entre suscriptores y encuesta mensual de mejoras, cuyas bases se publicarán antes de celebrarse.</li>
          <li><strong>Contratación y pago:</strong> necesitas una cuenta gratuita. El pago lo procesa Stripe; no vemos ni guardamos los datos de tu tarjeta. La suscripción se renueva automáticamente cada mes hasta que la canceles.</li>
          <li><strong>Cancelación:</strong> sin permanencia. Puedes cancelar cuando quieras; conservarás las ventajas hasta el final del periodo ya pagado y después volverás al plan gratuito, sin perder tu cuenta, tus puntos ni tus comentarios.</li>
          <li><strong>Desistimiento y reembolsos:</strong> es contenido y servicio digital de acceso inmediato: al contratar aceptas expresamente que el servicio comience al momento y conoces que, una vez iniciado con tu consentimiento, el derecho de desistimiento de 14 días puede no aplicar conforme a la normativa de consumidores. Si el servicio falla por nuestra parte, escríbenos y lo resolveremos, incluido el reembolso cuando corresponda. Tus derechos legales quedan intactos.</li>
          <li><strong>Puntos sin valor:</strong> los puntos de ciudadano y el saldo de predicciones son puntos de juego sin valor económico, también para suscriptores: no se pueden comprar por separado, vender ni canjear por dinero ni premios. La suscripción paga ventajas dentro de la web.</li>
          <li><strong>Precio:</strong> si el precio cambiara, te avisaremos antes de la renovación afectada y podrás cancelar sin coste.</li>
        </ul>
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
