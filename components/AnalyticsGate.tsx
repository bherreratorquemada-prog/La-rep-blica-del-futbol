"use client";
import { useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/next";
import { readConsent } from "./CookieConsent";

/**
 * Vercel Web Analytics (medición anónima y agregada, sin cookies) SOLO se
 * carga si el visitante ha aceptado la categoría «analíticas» en el banner
 * de cookies. Si rechaza o aún no ha elegido, no se carga nada. Reacciona a
 * los cambios de consentimiento («lrf:consent») sin recargar la página.
 * Nota: además hay que activar Analytics en el panel de Vercel del proyecto
 * para que los datos se recojan (ver README).
 */
export default function AnalyticsGate() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const sync = () => setEnabled(readConsent()?.analytics === true);
    sync();
    window.addEventListener("lrf:consent", sync);
    return () => window.removeEventListener("lrf:consent", sync);
  }, []);

  if (!enabled) return null;
  return <Analytics />;
}
