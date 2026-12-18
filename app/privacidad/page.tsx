import Link from "next/link";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Política de privacidad", "Cómo tratamos tus datos personales en La República del Fútbol, conforme al RGPD y la LOPDGDD.", "/privacidad");

export default function Privacidad() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold uppercase">Política de privacidad</h1>
      <p className="mt-3 text-sm text-stone-400">Última actualización: diciembre de 2026. Esta política describe el funcionamiento real y actual de la web.</p>
      <div className="prose-legal mt-6">
        <h2>1. Responsable del tratamiento</h2>
        <p>Responsable: Blanca Herrera Torquemada. NIF: 51733811A. Domicilio: Camino de los Malatones 63, Algete, Madrid. Email de contacto: <a href="mailto:republicadelfutbol2026@gmail.com">republicadelfutbol2026@gmail.com</a>.</p>
        <h2>2. Qué datos tratamos hoy</h2>
        <ul>
          <li><strong>Formulario de contacto:</strong> nombre, email y mensaje que tú escribes. Se guardan en nuestra base de datos (Redis de Upstash, alojada en la UE) y, si el envío por correo está configurado, también se remiten por email a la propietaria de la web mediante Resend, únicamente para leer tu mensaje y responderte.</li>
          <li><strong>Votaciones:</strong> al votar guardamos el recuento agregado (sin identificarte) en nuestra base de datos y una cookie técnica en tu navegador para evitar votos duplicados en la misma votación. No se asocia a ninguna cuenta.</li>
          <li><strong>Contador de lecturas de artículos:</strong> al abrir un artículo sumamos 1 a un total agregado y anónimo por artículo en nuestra base de datos, para saber cuál es el más leído. No se usan cookies nuevas ni se te identifica; en tu navegador solo queda una marca de sesión para no contar dos veces la misma lectura.</li>
          <li><strong>Perfil e insignias de Mi República:</strong> sin cuenta, tu alias, tu equipo favorito y tu actividad (votos emitidos, récord de trivia, artículos leídos) se guardan solo en el almacenamiento local de tu navegador. Con cuenta, tu alias y tu equipo favorito se sincronizan en nuestra base de datos (Supabase, alojada en la UE) para que aparezcan en tus dispositivos; tu actividad e insignias siguen solo en tu dispositivo.</li>
          <li><strong>Cuenta de usuario (opcional):</strong> si te registras, tratamos tu correo electrónico y tu contraseña cifrada (gestionada por Supabase Auth; nunca la vemos en claro) para crear tu cuenta, confirmar tu correo, mantener tu sesión y permitirte comentar. La sesión se guarda en tu navegador como almacenamiento técnico necesario.</li>
          <li><strong>Promociones por correo (opcional):</strong> solo si marcas expresamente la casilla al registrarte, guardamos tu decisión, la fecha y la versión del texto aceptado para enviarte actualizaciones, novedades y ofertas de La República del Fútbol. La casilla viene sin marcar y no es necesaria para crear tu cuenta. Puedes retirar el consentimiento cuando quieras escribiéndonos o mediante el enlace de baja de esos correos.</li>
          <li><strong>Comentarios:</strong> si comentas un artículo, guardamos tu alias, el texto y la fecha, visibles públicamente en la página del artículo. Puedes borrar tus comentarios cuando quieras.</li>
          <li><strong>Quiniela, predicciones y puntos de ciudadano:</strong> sin cuenta, tu quiniela, tus predicciones, tu saldo y tus puntos se guardan solo en el almacenamiento local de tu navegador. Con cuenta, se sincronizan en nuestra base de datos (Supabase, alojada en la UE) asociados a tu usuario, y tu alias, tus puntos y tus pronósticos de quiniela son visibles públicamente en las clasificaciones y el ranking. Los puntos son de juego, sin valor monetario: no se pueden comprar, vender ni canjear por dinero ni premios.</li>
          <li><strong>App instalable y tarjeta de ciudadano:</strong> si instalas la web como app, tu navegador guarda en tu dispositivo una copia de recursos estáticos propios (iconos y código de la interfaz) y una página de aviso sin conexión, para que la app abra; no se guardan tus datos, tus votos ni respuestas de la API, y no es una herramienta de seguimiento. Tu tarjeta de ciudadano se genera en tu propio dispositivo y solo se comparte si tú lo decides.</li>
          <li><strong>Lista de espera Ciudadano de Oro:</strong> si te apuntas, guardamos tu correo (y tu usuario si tienes sesión) solo para avisarte de la activación de la suscripción en enero de 2027, con tu consentimiento expreso. No se usa para otra publicidad y puedes pedir su borrado cuando quieras.</li>
          <li><strong>Suscripción premium (desde su activación en enero de 2027):</strong> si te suscribes a Ciudadano de Oro, tratamos tu usuario, el estado de la suscripción, la fecha de fin de periodo y los identificadores de cliente y suscripción de Stripe para activar tus ventajas. El pago lo procesa <strong>Stripe</strong> como encargado del tratamiento: los datos de tu tarjeta los recoge Stripe directamente y nunca llegan a nuestros servidores. Tu condición de Ciudadano de Oro (solo tu identificador de usuario, sin datos de pago) es visible para mostrar tu insignia dorada y la liga privada.</li>
          <li><strong>Preferencias de cookies:</strong> tu elección se guarda en tu propio navegador (almacenamiento local), no en nuestros servidores.</li>
          <li><strong>Datos técnicos:</strong> el servidor puede registrar dirección IP y agente de navegador por seguridad y funcionamiento.</li>
                  </ul>
        <h2>3. Finalidades y base jurídica</h2>
        <ul>
          <li>Responder a tu mensaje: tu consentimiento y medidas precontractuales (art. 6.1.a y 6.1.b RGPD).</li>
          <li>Crear y gestionar tu cuenta, sincronizar tu perfil y publicar tus comentarios: ejecución del servicio que solicitas al registrarte (art. 6.1.b RGPD) y tu consentimiento.</li>
          <li>Promociones por correo y lista de espera de Ciudadano de Oro: tu consentimiento expreso (art. 6.1.a RGPD), retirable en cualquier momento. Gestión de la suscripción y cobros cuando se active: ejecución del contrato (art. 6.1.b RGPD) y obligaciones legales fiscales y contables (art. 6.1.c RGPD).</li>
          <li>Seguridad y funcionamiento de la web: interés legítimo (art. 6.1.f RGPD).</li>
          <li>Analítica y publicidad, solo si las aceptas en el banner de cookies: tu consentimiento (art. 6.1.a RGPD), retirable en cualquier momento.</li>
        </ul>
        <h2>4. Conservación</h2>
        <p>Los mensajes de contacto se conservan solo el tiempo necesario para responder y atender posibles reclamaciones, y después se eliminan. Los recuentos de votos son agregados anónimos y se conservan mientras la votación esté activa. Tu cuenta, tu perfil sincronizado y tus comentarios se conservan mientras mantengas la cuenta; puedes borrar tus comentarios en cualquier momento y pedir la supresión completa de tu cuenta y tus datos escribiéndonos.</p>
        <h2>5. Destinatarios y servicios externos</h2>
        <ul>
          <li><strong>Vercel Web Analytics</strong> (solo si aceptas la categoría analíticas): medición de visitas anónima y agregada, sin cookies y sin identificarte. Si rechazas las analíticas, no se carga.</li>
          <li><strong>Google Analytics 4</strong> (solo si está configurado y aceptas cookies analíticas): medición de audiencia.</li>
          <li><strong>Resend</strong> (si el envío por correo está configurado): remite los mensajes del formulario de contacto al correo de la propietaria.</li>
          <li><strong>Google AdSense</strong> (solo si está configurado y aceptas cookies publicitarias): Google y sus socios pueden usar cookies para mostrar anuncios personalizados o no personalizados según tu consentimiento. Puedes gestionar tus preferencias en el banner de cookies y en las herramientas de Google: <a href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">Configuración de anuncios de Google</a>.</li>
          <li><strong>Supabase</strong> (proyecto en la UE): autenticación de cuentas, perfil sincronizado, comentarios, puntos, lista de espera y estado de suscripción, con reglas de seguridad por fila para que cada persona solo acceda a sus datos.</li>
          <li><strong>Stripe</strong> (desde la activación de la suscripción en enero de 2027): procesador de pagos de Ciudadano de Oro. Recoge los datos de pago directamente y nos confirma el estado de la suscripción; su tratamiento se rige también por su política de privacidad.</li>
          <li><strong>Vercel</strong>: alojamiento de la web. <strong>Upstash</strong>: base de datos Redis donde se guardan los recuentos de votos, el contador agregado de lecturas de artículos y los mensajes de contacto.</li>
          <li><strong>Football Charts (football-charts.com) y TheSportsDB</strong>: fuentes de los datos deportivos de Primera y Segunda División que mostramos (clasificación, resultados, escudos e índice). No les enviamos datos personales.</li>
        </ul>
        <p>No vendemos tus datos personales.</p>
        <h2>6. Tus derechos</h2>
        <p>Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a <a href="mailto:republicadelfutbol2026@gmail.com">republicadelfutbol2026@gmail.com</a>. También puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es) si consideras que el tratamiento no se ajusta a la normativa.</p>
        <h2>7. Cookies</h2>
        <p>Consulta la <Link href="/cookies">política de cookies</Link> para ver categorías, proveedores y cómo cambiar tu consentimiento.</p>
        <h2>8. Menores</h2>
        <p>La web no está dirigida a menores de 14 años y el registro de cuenta requiere tener al menos esa edad, conforme a la normativa española.</p>
        <h2>9. Cambios</h2>
        <p>La suscripción Ciudadano de Oro se activa en enero de 2027; esta política ya describe ese tratamiento para que lo conozcas antes de contratar. Si cambian los tratamientos, actualizaremos esta política antes de que empiecen.</p>
      </div>
    </section>
  );
}
