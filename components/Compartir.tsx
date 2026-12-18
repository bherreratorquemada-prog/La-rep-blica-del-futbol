"use client";
// Botones de compartir en un toque: WhatsApp, X y copiar enlace.
// El texto lleva la pregunta o título de la pieza y la URL de la página
// actual (se lee al montar, para que funcione en cualquier sección sin
// pasar rutas a mano y respete el dominio que haya en cada momento).
import { useEffect, useState } from "react";

export default function Compartir({
  texto,
  etiqueta = "Compartir",
  className = "",
  destacado = false,
}: {
  texto: string;
  etiqueta?: string;
  className?: string;
  destacado?: boolean;
}) {
  const [url, setUrl] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [errorCopia, setErrorCopia] = useState(false);
  const [puedeNativo, setPuedeNativo] = useState(false);

  useEffect(() => {
    setUrl(window.location.href);
    setPuedeNativo(typeof navigator !== "undefined" && "share" in navigator);
  }, []);

  const textoConUrl = url ? `${texto} ${url}` : texto;
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(textoConUrl)}`;
  const x = `https://twitter.com/intent/tweet?text=${encodeURIComponent(texto)}&url=${encodeURIComponent(url)}`;

  async function copiar() {
    setCopiado(false);
    setErrorCopia(false);
    try {
      await navigator.clipboard.writeText(url || window.location.href);
      setCopiado(true);
    } catch {
      setErrorCopia(true);
    }
  }

  async function nativo() {
    try {
      await navigator.share({ title: "La República del Fútbol", text: texto, url: url || window.location.href });
    } catch { /* cancelado por la persona */ }
  }

  const claseBoton =
    "inline-flex min-h-11 items-center gap-2 rounded-full border border-[#2a2a30] px-4 text-sm font-semibold text-stone-200 transition hover:border-[#d4af37] hover:text-[#f0d98c]";

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`} role="group" aria-label={`${etiqueta} en WhatsApp, X o copiar el enlace`}>
      <span className="text-sm font-semibold text-stone-400">{etiqueta}:</span>
      {puedeNativo && (
        <button type="button" onClick={nativo} className={destacado ? "btn-gold inline-flex min-h-11 items-center rounded-full px-5 text-sm font-bold" : claseBoton} aria-label={`${etiqueta} con el menú de compartir del móvil`}>
          ⚔ Retar en un toque
        </button>
      )}
      <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={claseBoton} aria-label="Compartir en WhatsApp">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3Z"/></svg>
        WhatsApp
      </a>
      <a href={x} target="_blank" rel="noopener noreferrer" className={claseBoton} aria-label="Compartir en X">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.2l7.3-8.3L2.8 2h6.4l4.4 5.9L18.9 2Zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20Z"/></svg>
        X
      </a>
      <button type="button" onClick={copiar} className={claseBoton} aria-label="Copiar enlace de esta página">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>
        {copiado ? "¡Enlace copiado!" : "Copiar enlace"}
      </button>
      {errorCopia && (
        <span className="text-sm text-stone-400" role="status">
          No se pudo copiar; copia la dirección del navegador.
        </span>
      )}
    </div>
  );
}
