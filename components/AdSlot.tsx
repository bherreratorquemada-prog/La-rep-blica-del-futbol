"use client";
import { useEffect, useRef, useState } from "react";
import { readConsent } from "./CookieConsent";
import { usePremium } from "@/lib/premium";

declare global { interface Window { adsbygoogle?: unknown[] } }

/**
 * Espacio publicitario reservado (evita saltos de diseño / CLS).
 * Sin ID de AdSense o sin consentimiento publicitario NO se carga ningún anuncio
 * ni se simula publicidad real: solo se muestra el hueco reservado.
 * Ciudadanos de Oro navegan SIN anuncios: el hueco desaparece por completo.
 */
export default function AdSlot({ slot, label = "Publicidad" }: { slot?: string; label?: string }) {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID ?? "";
  const [allowed, setAllowed] = useState(false);
  const { premium } = usePremium();
  const pushed = useRef(false);

  useEffect(() => {
    const check = () => setAllowed(!!clientId && readConsent()?.advertising === true);
    check();
    window.addEventListener("lrf:consent", check);
    return () => window.removeEventListener("lrf:consent", check);
  }, [clientId]);

  useEffect(() => {
    if (allowed && slot && !pushed.current) {
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); pushed.current = true; } catch { /* sin anuncios */ }
    }
  }, [allowed, slot]);

  if (premium) return null;

  return (
    <aside aria-label={label} className="mx-auto my-10 flex min-h-[120px] w-full max-w-3xl items-center justify-center rounded-xl border border-dashed border-[#2a2a30] bg-[#101013] px-4 py-6 text-center">
      {allowed && slot ? (
        <ins className="adsbygoogle block w-full" style={{ display: "block" }}
          data-ad-client={clientId} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
      ) : (
        <p className="text-xs uppercase tracking-[0.25em] text-stone-500">Espacio reservado para publicidad</p>
      )}
    </aside>
  );
}
