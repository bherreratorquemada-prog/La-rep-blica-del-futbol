"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

export type Consent = { necessary: true; analytics: boolean; advertising: boolean; personalization: boolean; ts: number };
const KEY = "lrf-consent-v1";

export function readConsent(): Consent | null {
  try { const raw = localStorage.getItem(KEY); return raw ? (JSON.parse(raw) as Consent) : null; } catch { return null; }
}

function loadScript(src: string, attrs: Record<string, string> = {}) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const s = document.createElement("script");
  s.src = src; s.async = true;
  Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
  document.head.appendChild(s);
}

/** Carga GA4/AdSense SOLO si hay identificador configurado y consentimiento de su categoría. */
function applyConsent(c: Consent) {
  const ga = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
  const ads = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID ?? "";
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  w.gtag = w.gtag || function gtag(...args: unknown[]) { w.dataLayer!.push(args); };
  // Google Consent Mode v2
  w.gtag("consent", "default", {
    ad_storage: c.advertising ? "granted" : "denied",
    ad_user_data: c.advertising ? "granted" : "denied",
    ad_personalization: c.advertising ? "granted" : "denied",
    analytics_storage: c.analytics ? "granted" : "denied",
    functionality_storage: c.personalization ? "granted" : "denied",
    personalization_storage: c.personalization ? "granted" : "denied",
    security_storage: "granted",
  });
  w.gtag("consent", "update", {
    ad_storage: c.advertising ? "granted" : "denied",
    ad_user_data: c.advertising ? "granted" : "denied",
    ad_personalization: c.advertising ? "granted" : "denied",
    analytics_storage: c.analytics ? "granted" : "denied",
  });
  if (ga && c.analytics) {
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${ga}`);
    w.gtag("js", new Date());
    w.gtag("config", ga, { anonymize_ip: true });
  }
  if (ads && c.advertising) {
    loadScript(`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ads}`, { crossOrigin: "anonymous" });
  }
  window.dispatchEvent(new Event("lrf:consent"));
}

const categories = [
  { key: "necessary", title: "Necesarias", desc: "Imprescindibles para que la web funcione y recordar tu elección de cookies. Siempre activas.", locked: true },
  { key: "analytics", title: "Analíticas", desc: "Nos ayudan a entender qué secciones gustan más (Vercel Web Analytics, medición anónima sin cookies, y Google Analytics 4 si está configurado). Sin tu permiso no se carga ninguna.", locked: false },
  { key: "advertising", title: "Publicitarias", desc: "Permiten mostrar anuncios de Google AdSense y medirlos. Sin tu permiso no se cargan.", locked: false },
  { key: "personalization", title: "Personalización", desc: "Recuerdan tus preferencias, como tu equipo favorito, para adaptar la experiencia.", locked: false },
] as const;

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [configuring, setConfiguring] = useState(false);
  const [prefs, setPrefs] = useState({ analytics: false, advertising: false, personalization: false });

  useEffect(() => {
    const existing = readConsent();
    if (existing) applyConsent(existing); else setVisible(true);
    const open = () => { const c = readConsent(); if (c) setPrefs({ analytics: c.analytics, advertising: c.advertising, personalization: c.personalization }); setConfiguring(true); setVisible(true); };
    window.addEventListener("lrf:open-cookies", open);
    return () => window.removeEventListener("lrf:open-cookies", open);
  }, []);

  const save = useCallback((p: typeof prefs) => {
    const consent: Consent = { necessary: true, ...p, ts: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(consent)); } catch { /* modo privado */ }
    applyConsent(consent);
    setVisible(false); setConfiguring(false);
  }, []);

  if (!visible) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-5" role="dialog" aria-modal="false" aria-label="Consentimiento de cookies">
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#d4af37]/40 bg-[#121215] p-5 shadow-2xl shadow-black/60">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">Tu privacidad, tus reglas</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-300">
          Usamos cookies necesarias para que la web funcione. Las analíticas, publicitarias y de personalización solo se activan si tú lo permites.
          Más información en la <Link href="/cookies" className="text-[#f0d98c] underline">política de cookies</Link>.
        </p>
        {configuring && (
          <div className="mt-4 grid gap-3">
            {categories.map((cat) => (
              <label key={cat.key} className="flex items-start justify-between gap-4 rounded-xl border border-[#2a2a30] p-3">
                <span><span className="font-semibold">{cat.title}</span>
                  <span className="mt-1 block text-sm text-stone-400">{cat.desc}</span></span>
                <input type="checkbox" className="mt-1 h-6 w-6 shrink-0 accent-[#d4af37]"
                  disabled={cat.locked}
                  checked={cat.locked ? true : prefs[cat.key as keyof typeof prefs]}
                  onChange={(e) => setPrefs({ ...prefs, [cat.key]: e.target.checked })}
                  aria-label={`Cookies ${cat.title.toLowerCase()}`} />
              </label>
            ))}
          </div>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={() => save({ analytics: true, advertising: true, personalization: true })}
            className="btn-gold min-h-12 flex-1 rounded-full px-5">Aceptar todas</button>
          <button type="button" onClick={() => save({ analytics: false, advertising: false, personalization: false })}
            className="min-h-12 flex-1 rounded-full border border-stone-400 px-5 font-semibold text-white hover:border-white">Rechazar todas</button>
          {configuring ? (
            <button type="button" onClick={() => save(prefs)}
              className="min-h-12 flex-1 rounded-full border border-[#d4af37] px-5 font-semibold text-[#f0d98c]">Guardar preferencias</button>
          ) : (
            <button type="button" onClick={() => setConfiguring(true)}
              className="min-h-12 flex-1 rounded-full border border-[#d4af37] px-5 font-semibold text-[#f0d98c]">Configurar</button>
          )}
        </div>
        <p className="mt-3 text-xs text-stone-500">Puedes cambiar o retirar tu consentimiento cuando quieras desde «Configurar cookies» en el pie de página.</p>
      </div>
    </div>
  );
}
