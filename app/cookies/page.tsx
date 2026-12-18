"use client";
import { useEffect } from "react";

export default function Cookies() {
  useEffect(() => { document.title = "Política de cookies | LA REPÚBLICA DEL FÚTBOL"; }, []);
  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold uppercase">Política de cookies</h1>
      <div className="prose-legal mt-6">
        <h2>Qué son</h2>
        <p>Las cookies y tecnologías similares (como el almacenamiento local del navegador) guardan información en tu dispositivo. Solo activamos las no necesarias con tu consentimiento previo.</p>
        <h2>Categorías que usamos o podemos usar</h2>
        <ul>
          <li><strong>Necesarias:</strong> funcionamiento básico, recordar tu elección de consentimiento, evitar votos duplicados y, si inicias sesión, mantener tu sesión de cuenta (almacenamiento técnico de Supabase Auth). No requieren permiso y no se usan para publicidad.</li>
          <li><strong>Analíticas:</strong> Vercel Web Analytics (medición de visitas anónima y agregada, sin cookies) y Google Analytics 4 si está configurado. Solo se cargan si aceptas esta categoría; si la rechazas, no se carga ninguna medición.</li>
          <li><strong>Publicitarias:</strong> Google AdSense y sus socios, solo si está configurado y las aceptas. Pueden mostrar anuncios personalizados o no personalizados según tu elección.</li>
          <li><strong>Personalización:</strong> recordar preferencias como tu equipo favorito.</li>
        </ul>
        <h2>Cómo cambiar tu elección</h2>
        <p>Puedes aceptar, rechazar o configurar cada categoría, y retirar tu consentimiento en cualquier momento:</p>
        <p>
          <button type="button" onClick={() => window.dispatchEvent(new Event("lrf:open-cookies"))}
            className="btn-gold min-h-12 rounded-full px-6">Configurar cookies</button>
        </p>
        <p>También puedes borrar las cookies desde los ajustes de tu navegador. Ten en cuenta que, si rechazas las publicitarias, seguirás viendo la web igual; simplemente no se cargarán anuncios basados en cookies.</p>
        <h2>Proveedores</h2>
        <p>Supabase (sesión de cuenta, necesaria), Stripe (pago seguro de la suscripción Ciudadano de Oro cuando se active, en su propia página de pago), Vercel (Web Analytics) y Google (Analytics y AdSense) actúan como proveedores externos cuando esos servicios están activos y, en su caso, consentidos. Su tratamiento se rige también por las políticas de cada proveedor.</p>
      </div>
    </section>
  );
}
