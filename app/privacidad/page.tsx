import Link from "next/link";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("Política de privacidad", "Cómo tratamos tus datos personales en La República del Fútbol, conforme al RGPD y la LOPDGDD.", "/privacidad");

const P = ({ children }: { children: string }) => <span className="pending">[PENDIENTE: {children}]</span>;

export default function Privacidad() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold uppercase">Política de privacidad</h1>
      <p className="mt-3 text-sm text-stone-400">Última actualización: diciembre de 2026. Esta política describe el funcionamiento real y actual de la web.</p>
      <div className="prose-legal mt-6">
        <h2>1. Responsable del tratamiento</h2>
        <p>Responsable: <P>nombre y apellidos o razón social</P>. NIF/CIF: <P>NIF</P>. Domicilio: <P>domicilio postal</P>. Email de contacto: <P>email de contacto</P>.</p>
        <h2>2. Qué datos tratamos hoy</h2>
        <ul>
          <li><strong>Formulario de contacto (demo):</strong> nombre, email y mensaje que tú escribes. Actualmente no se almacenan en ninguna base de datos ni se envían a un buzón: solo se validan en el servidor para responderte.</li>
          <li><strong>Votaciones:</strong> al votar guardamos el recuento agregado (sin identificarte) y una cookie técnica en tu navegador para evitar votos duplicados en la misma votación. No se asocia a ninguna cuenta.</li>
          <li><strong>Preferencias de cookies:</strong> tu elección se guarda en tu propio navegador (almacenamiento local), no en nuestros servidores.</li>
          <li><strong>Datos técnicos:</strong> el servidor puede registrar dirección IP y agente de navegador por seguridad y funcionamiento.</li>
          <li>Todavía <strong>no hay registro de cuentas</strong>: no pedimos contraseñas ni perfiles personales.</li>
        </ul>
        <h2>3. Finalidades y base jurídica</h2>
        <ul>
          <li>Responder a tu mensaje: tu consentimiento y medidas precontractuales (art. 6.1.a y 6.1.b RGPD).</li>
          <li>Seguridad y funcionamiento de la web: interés legítimo (art. 6.1.f RGPD).</li>
          <li>Analítica y publicidad, solo si las aceptas en el banner de cookies: tu consentimiento (art. 6.1.a RGPD), retirable en cualquier momento.</li>
        </ul>
        <h2>4. Conservación</h2>
        <p>Los datos del formulario no se conservan actualmente. Cuando exista buzón o cuentas, se conservarán solo el tiempo necesario para la finalidad y los plazos legales aplicables, y esta política se actualizará.</p>
        <h2>5. Destinatarios y servicios externos</h2>
        <ul>
          <li><strong>Google Analytics 4</strong> (solo si está configurado y aceptas cookies analíticas): medición de audiencia.</li>
          <li><strong>Google AdSense</strong> (solo si está configurado y aceptas cookies publicitarias): Google y sus socios pueden usar cookies para mostrar anuncios personalizados o no personalizados según tu consentimiento. Puedes gestionar tus preferencias en el banner de cookies y en las herramientas de Google: <a href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">Configuración de anuncios de Google</a>.</li>
          <li>Proveedor de alojamiento web: <P>nombre del hosting cuando se despliegue</P>.</li>
        </ul>
        <p>No vendemos tus datos personales.</p>
        <h2>6. Tus derechos</h2>
        <p>Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a <P>email de contacto</P>. También puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es) si consideras que el tratamiento no se ajusta a la normativa.</p>
        <h2>7. Cookies</h2>
        <p>Consulta la <Link href="/cookies">política de cookies</Link> para ver categorías, proveedores y cómo cambiar tu consentimiento.</p>
        <h2>8. Menores</h2>
        <p>La web no está dirigida a menores de 14 años. Si en el futuro hay cuentas, el registro cumplirá la edad mínima aplicable en España.</p>
        <h2>9. Cambios</h2>
        <p>Si activamos cuentas, suscripciones, analítica o publicidad, actualizaremos esta política antes de que esos tratamientos empiecen.</p>
      </div>
    </section>
  );
}
