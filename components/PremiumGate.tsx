"use client";
// Candado premium reutilizable: explica qué se desbloquea y enlaza a
// /premium. Nunca simula contenido ni pago.
import Link from "next/link";
import { PREMIUM } from "@/lib/premium";

export default function PremiumGate({
  titulo,
  descripcion,
  compacto = false,
}: {
  titulo: string;
  descripcion: string;
  compacto?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-[#d4af37]/60 bg-gradient-to-br from-[#d4af37]/15 via-[#141417] to-[#8b1e1e]/20 ${compacto ? "p-4" : "p-6"}`}
      role="note"
      aria-label={`Contenido exclusivo de ${PREMIUM.nombre}: ${titulo}`}
    >
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">
        ◆ Exclusivo {PREMIUM.nombre}
      </p>
      <p className={`mt-2 font-[family-name:var(--font-display)] font-bold uppercase ${compacto ? "text-lg" : "text-2xl"}`}>
        {titulo}
      </p>
      <p className="mt-2 leading-relaxed text-stone-300">{descripcion}</p>
      <Link
        href="/premium"
        className="btn-gold mt-4 inline-flex min-h-11 items-center rounded-full px-6 font-semibold"
      >
        Quiero ser de Oro · {PREMIUM.precio}/{PREMIUM.periodo}
      </Link>
      <p className="mt-2 text-sm text-stone-400">
        Se activa en {PREMIUM.activacion}. Apúntate a la lista de espera sin pagar nada ahora.
      </p>
    </div>
  );
}
