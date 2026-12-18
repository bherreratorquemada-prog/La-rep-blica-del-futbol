"use client";
// Cuenta atrás al próximo partido: se actualiza cada minuto en el cliente.
import { useEffect, useState } from "react";

function textoRestante(objetivo: number, ahora: number): string {
  const ms = objetivo - ahora;
  if (ms <= 0) return "¡Ya rueda el balón o está a punto de hacerlo!";
  const minutos = Math.floor(ms / 60000);
  const dias = Math.floor(minutos / 1440);
  const horas = Math.floor((minutos % 1440) / 60);
  const mins = minutos % 60;
  if (dias > 0) return `Faltan ${dias} ${dias === 1 ? "día" : "días"} y ${horas} h`;
  if (horas > 0) return `Faltan ${horas} h y ${mins} min`;
  return `Faltan ${mins} ${mins === 1 ? "minuto" : "minutos"}`;
}

export default function CuentaAtras({ fechaIso, etiqueta }: { fechaIso: string; etiqueta: string }) {
  const [ahora, setAhora] = useState<number | null>(null);
  useEffect(() => {
    setAhora(Date.now());
    const id = window.setInterval(() => setAhora(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  const objetivo = new Date(fechaIso).getTime();
  if (Number.isNaN(objetivo)) return null;
  return (
    <p className="text-sm text-stone-300" role="status">
      <span className="font-semibold text-[#f0d98c]">{etiqueta}:</span>{" "}
      {ahora === null ? "calculando…" : textoRestante(objetivo, ahora)}
    </p>
  );
}
