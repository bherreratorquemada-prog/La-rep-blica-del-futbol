"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { tribunalCase } from "@/lib/polls";

// Resumen en portada del veredicto real del Tribunal (recuento de lectores).
export default function VerdictSummary() {
  const [data, setData] = useState<{ tally: Record<string, number>; total: number; shared: boolean } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch(`/api/votos?poll=${encodeURIComponent(tribunalCase.id)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  const guilty = data && data.total > 0 ? Math.round(((data.tally.culpable ?? 0) / data.total) * 100) : 0;
  const innocent = data && data.total > 0 ? 100 - guilty : 0;

  return (
    <article className="card border-[#8b1e1e]/60 p-6" style={{ background: "linear-gradient(160deg,#221014,#101013)" }}>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-300">Tribunal Supremo · Veredicto de los lectores</p>
      <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">{tribunalCase.title}</h3>
      <p className="mt-3 leading-relaxed text-stone-300">{tribunalCase.body}</p>
      {failed ? (
        <p className="mt-5 text-sm text-stone-400">No se pudo cargar el veredicto ahora mismo.</p>
      ) : !data ? (
        <p className="mt-5 text-sm text-stone-400">Cargando veredicto…</p>
      ) : data.total === 0 ? (
        <p className="mt-5 text-sm text-stone-300">Aún no hay votos: sé la primera persona en dictar sentencia.</p>
      ) : (
        <div className="mt-5" role="img" aria-label={`Veredicto de los lectores: ${guilty}% culpable, ${innocent}% inocente, con ${data.total} votos`}>
          <div className="flex h-4 overflow-hidden rounded-full">
            <div className="bg-[#b91c1c]" style={{ width: `${guilty}%` }} />
            <div className="bg-[#d4af37]" style={{ width: `${innocent}%` }} />
          </div>
          <p className="mt-2 flex justify-between text-sm">
            <span className="text-red-300">Culpable {guilty}%</span>
            <span className="text-[#f0d98c]">Inocente {innocent}%</span>
          </p>
          <p className="mt-1 text-xs text-stone-500">
            {data.total.toLocaleString("es-ES")} {data.total === 1 ? "voto" : "votos"} de lectores
            {data.shared ? "" : " en esta sesión del servidor (recuento aún no permanente)"}
          </p>
        </div>
      )}
      <Link href="/tribunal-supremo" className="mt-5 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">Dictar sentencia →</Link>
    </article>
  );
}
