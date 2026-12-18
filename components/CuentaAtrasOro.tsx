"use client";
// Cuenta atrás al lanzamiento de Ciudadano de Oro: 4 de enero de 2027, 00:00 (Europe/Madrid).
import Link from "next/link";
import { useEffect, useState } from "react";

const OBJETIVO = new Date("2027-01-04T00:00:00+01:00").getTime();

function partes(ms: number) {
  const seg = Math.max(0, Math.floor(ms / 1000));
  return {
    dias: Math.floor(seg / 86400),
    horas: Math.floor((seg % 86400) / 3600),
    minutos: Math.floor((seg % 3600) / 60),
    segundos: seg % 60,
  };
}

export default function CuentaAtrasOro({ compacta = false }: { compacta?: boolean }) {
  const [ahora, setAhora] = useState<number | null>(null);
  useEffect(() => {
    setAhora(Date.now());
    const id = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const resto = ahora === null ? null : OBJETIVO - ahora;
  const p = resto === null ? null : partes(resto);
  const unidades: [number | string, string][] = p
    ? [
        [p.dias, p.dias === 1 ? "día" : "días"],
        [String(p.horas).padStart(2, "0"), "horas"],
        [String(p.minutos).padStart(2, "0"), "min"],
        [String(p.segundos).padStart(2, "0"), "seg"],
      ]
    : [["--", "días"], ["--", "horas"], ["--", "min"], ["--", "seg"]];

  return (
    <section
      aria-label="Cuenta atrás para Ciudadano de Oro, 4 de enero de 2027"
      className={`border-y border-[#d4af37]/50 bg-gradient-to-r from-[#8b1e1e]/30 via-[#141417] to-[#d4af37]/20 ${compacta ? "rounded-2xl border" : ""}`}
    >
      <div className={`mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 text-center sm:px-6 ${compacta ? "py-6" : "py-7"}`}>
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#f0d98c]">
          ◆ 4 de enero · Empieza Ciudadano de Oro
        </p>
        {resto !== null && resto <= 0 ? (
          <p className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
            <span className="gold-text">Ciudadano de Oro ya está aquí</span>
          </p>
        ) : (
          <div className="flex items-stretch justify-center gap-2 sm:gap-3" role="timer" aria-live="off">
            {unidades.map(([valor, etiqueta]) => (
              <div key={etiqueta} className="min-w-[4.25rem] rounded-2xl border border-[#d4af37]/50 bg-black/50 px-3 py-3 sm:min-w-[5.5rem]">
                <span className="gold-text block font-[family-name:var(--font-display)] text-4xl font-bold leading-none tabular-nums sm:text-5xl">
                  {valor}
                </span>
                <span className="mt-1 block text-[0.65rem] font-bold uppercase tracking-[0.2em] text-stone-300">
                  {etiqueta}
                </span>
              </div>
            ))}
          </div>
        )}
        <p className="max-w-2xl leading-relaxed text-stone-200">
          Puntos dobles, sin anuncios, Cámara Alta y artículos 12 horas antes.
          <strong className="text-white"> 4,99 €/mes, sin permanencia.</strong> Hoy no se cobra nada.
        </p>
        <Link href="/premium" className="btn-gold inline-flex min-h-12 items-center rounded-full px-7 text-lg">
          Apuntarme a la lista de espera →
        </Link>
      </div>
    </section>
  );
}
