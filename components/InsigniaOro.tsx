"use client";
// Insignia dorada de Ciudadano de Oro, junto al alias en comentarios,
// ranking y perfil. Solo se muestra si la suscripción está activa de verdad.
export default function InsigniaOro({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-[#d4af37] bg-gradient-to-r from-[#d4af37]/30 to-[#f0d98c]/20 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#f0d98c] ${className}`}
      title="Ciudadano de Oro: suscriptor premium de La República del Fútbol"
    >
      <span aria-hidden="true">◆</span> Oro
    </span>
  );
}
