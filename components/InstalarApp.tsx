"use client";
// PWA instalable: registra el service worker (solo en producción) y ofrece
// instalar la app. En Android/Chrome usa beforeinstallprompt; en iOS, donde
// Safari no ofrece ese evento, muestra la instrucción breve. Banner discreto
// y descartable; si ya está instalada no aparece.
import { useEffect, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DESCARTE_KEY = "lrf-instalar-descartado";

export default function InstalarApp() {
  const [evento, setEvento] = useState<BeforeInstallPromptEvent | null>(null);
  const [esIos, setEsIos] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ayudaIos, setAyudaIos] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // Sin service worker la web sigue funcionando igual.
      });
    }
    const instalada =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (instalada) return;
    try {
      if (window.localStorage.getItem(DESCARTE_KEY)) return;
    } catch {
      // Sin almacenamiento, el banner simplemente puede reaparecer.
    }
    const ua = window.navigator.userAgent;
    const ios = /iphone|ipad|ipod/i.test(ua) && !/crios|fxios/i.test(ua);
    setEsIos(ios);
    if (ios) setVisible(true);
    const alPoderInstalar = (e: Event) => {
      e.preventDefault();
      setEvento(e as BeforeInstallPromptEvent);
      setVisible(true);
    };
    const alInstalar = () => setVisible(false);
    window.addEventListener("beforeinstallprompt", alPoderInstalar);
    window.addEventListener("appinstalled", alInstalar);
    return () => {
      window.removeEventListener("beforeinstallprompt", alPoderInstalar);
      window.removeEventListener("appinstalled", alInstalar);
    };
  }, []);

  function descartar() {
    setVisible(false);
    try {
      window.localStorage.setItem(DESCARTE_KEY, "1");
    } catch {
      // Nada que guardar.
    }
  }

  async function instalar() {
    if (evento) {
      await evento.prompt();
      const { outcome } = await evento.userChoice;
      if (outcome === "accepted") setVisible(false);
      setEvento(null);
      return;
    }
    if (esIos) setAyudaIos(!ayudaIos);
  }

  if (!visible) return null;
  return (
    <div
      className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-xl rounded-2xl border border-[#d4af37]/50 bg-[#101013]/97 p-4 shadow-2xl sm:inset-x-6"
      role="region"
      aria-label="Instalar la app de La República del Fútbol"
    >
      <div className="flex flex-wrap items-center gap-3">
        <p className="min-w-52 flex-1 text-sm leading-relaxed text-stone-200">
          <strong className="text-[#f0d98c]">La República, como app.</strong>{" "}
          Instálala gratis en tu pantalla de inicio: icono propio y pantalla completa.
        </p>
        <button type="button" onClick={instalar} className="btn-gold min-h-12 rounded-full px-5">
          Instalar la app
        </button>
        <button
          type="button"
          onClick={descartar}
          aria-label="Cerrar aviso de instalación"
          className="min-h-11 min-w-11 rounded-full border border-[#2a2a30] text-lg text-stone-300"
        >
          ×
        </button>
      </div>
      {ayudaIos && (
        <p className="mt-3 text-sm leading-relaxed text-stone-300" role="status">
          En iPhone o iPad: pulsa <strong className="text-[#f0d98c]">Compartir</strong> en Safari y después{" "}
          <strong className="text-[#f0d98c]">«Añadir a pantalla de inicio»</strong>. Quedará como una app más,
          con su icono y sin barra del navegador.
        </p>
      )}
    </div>
  );
}
