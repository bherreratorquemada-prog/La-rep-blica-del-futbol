"use client";
// Cuerpo de un artículo en acceso anticipado Ciudadano de Oro.
// Se pide al servidor con la sesión; sin premium se muestra el candado y
// la hora de apertura pública. Los artículos normales no usan esto.
import { useEffect, useState } from "react";
import PremiumGate from "./PremiumGate";
import { getSupabase } from "@/lib/supabase";

type Cuerpo = {
  intro: string;
  sections: { heading: string; paragraphs: string[] }[];
};

export default function CuerpoArticuloAnticipado({
  slug,
  apertura,
}: {
  slug: string;
  apertura: string; // ISO de premiumHasta
}) {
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
        const res = await fetch(`/api/articulos/contenido?slug=${encodeURIComponent(slug)}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (!alive) return;
        if (res.status === 401 || res.status === 403) {
          setBloqueado(true);
          return;
        }
        if (!res.ok) throw new Error();
        setCuerpo((await res.json()) as Cuerpo);
      } catch {
        if (alive) setError("No se pudo cargar el artículo ahora mismo. Recarga la página.");
      }
    })();
    return () => {
      alive = false;
    };
  }, [slug]);

  if (cuerpo) {
    return (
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
    );
  }

  if (error) return <p className="mt-8 text-stone-300" role="alert">{error}</p>;

  if (bloqueado) {
    const fecha = new Intl.DateTimeFormat("es-ES", {
      day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid",
    }).format(new Date(apertura));
    return (
      <div className="mt-8 grid gap-4">
        <p className="rounded-2xl border border-[#d4af37]/50 bg-[#d4af37]/10 px-5 py-4 leading-relaxed text-stone-200" role="status">
          ◆ Este artículo está en <strong>acceso anticipado para Ciudadanos de Oro</strong> y se abrirá
          a todo el mundo el <strong>{fecha}</strong> (12 horas después de su publicación).
        </p>
        <PremiumGate
          titulo="Lee los artículos 12 horas antes"
          descripcion="Con la rotación editorial diaria, los Ciudadanos de Oro leen cada pieza nueva medio día antes que el resto de la República."
        />
      </div>
    );
  }

  return <p className="mt-8 text-stone-400" role="status">Cargando artículo…</p>;
}
