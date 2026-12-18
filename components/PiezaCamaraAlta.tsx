"use client";
// Pieza de la Cámara Alta: el cuerpo se pide al servidor y solo llega si la
// suscripción está activa. Sin premium, candado honesto.
import { useEffect, useState } from "react";
import Link from "next/link";
import PremiumGate from "@/components/PremiumGate";
import { getSupabase } from "@/lib/supabase";
import type { PiezaCamaraAlta } from "@/lib/camaraAlta";

type Cuerpo = { intro: string; sections: { heading: string; paragraphs: string[] }[] };

export default function PiezaCamaraAltaClient({ pieza }: { pieza: PiezaCamaraAlta }) {
  const [cuerpo, setCuerpo] = useState<Cuerpo | null>(null);
  const [bloqueado, setBloqueado] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      const supabase = getSupabase();
      const { data: sesion } = supabase
        ? await supabase.auth.getSession()
        : { data: { session: null } };
      const token = sesion.session?.access_token;
      try {
        const res = await fetch(`/api/camara-alta/${encodeURIComponent(pieza.slug)}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!alive) return;
        if (res.status === 401 || res.status === 403) {
          setBloqueado(true);
          return;
        }
        if (!res.ok) throw new Error();
        const data = (await res.json()) as { cuerpo: Cuerpo };
        setCuerpo(data.cuerpo);
      } catch {
        if (alive) setError("No se pudo cargar la pieza ahora mismo. Recarga la página.");
      }
    })();
    return () => {
      alive = false;
    };
  }, [pieza.slug]);

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#f0d98c]">
        ◆ Cámara Alta · {pieza.tema} · {pieza.minutos} min
      </p>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl font-bold leading-tight sm:text-5xl">
        {pieza.titulo}
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-stone-300">{pieza.resumen}</p>
      <div className="gold-line mt-8 max-w-md" aria-hidden="true" />

      {cuerpo ? (
        <>
          <p className="mt-8 text-lg leading-relaxed text-stone-200">{cuerpo.intro}</p>
          {cuerpo.sections.map((s) => (
            <section key={s.heading} className="mt-10">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold uppercase leading-snug">
                {s.heading}
              </h2>
              {s.paragraphs.map((p, i) => (
                <p key={i} className="mt-4 leading-relaxed text-stone-300">{p}</p>
              ))}
            </section>
          ))}
        </>
      ) : error ? (
        <p className="mt-8 text-stone-300" role="alert">{error}</p>
      ) : bloqueado ? (
        <div className="mt-8">
          <PremiumGate
            titulo="Este análisis es de la Cámara Alta"
            descripcion="Solo los Ciudadanos de Oro leen las piezas completas de la Cámara Alta. La suscripción se activa en enero de 2027 por 4,99 €/mes, sin permanencia."
          />
        </div>
      ) : (
        <p className="mt-8 text-stone-400" role="status">Abriendo la Cámara…</p>
      )}

      <Link href="/camara-alta" className="mt-10 inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">
        ← Volver a la Cámara Alta
      </Link>
    </article>
  );
}
