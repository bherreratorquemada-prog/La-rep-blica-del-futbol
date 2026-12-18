"use client";
// CTA de Ciudadano de Oro, honesto según el estado real de los pagos:
// - Pagos sin activar (ahora): lista de espera real con consentimiento.
//   Nada de botones que simulen una suscripción.
// - Pagos activos (enero, con Stripe): botón de suscribirse que abre
//   Stripe Checkout con la sesión del usuario.
// - Ya premium: estado de la suscripción.
import { useEffect, useState } from "react";
import Link from "next/link";
import { PREMIUM, usePremium } from "@/lib/premium";
import { getSupabase, useSession } from "@/lib/supabase";

export default function PremiumCTA({ compacto = false }: { compacto?: boolean }) {
  const { user } = useSession();
  const { premium, periodoFin } = usePremium();
  const [pagosActivos, setPagosActivos] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [consentimiento, setConsentimiento] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/premium/checkout")
      .then((r) => r.json())
      .then((d: { pagosActivos?: boolean }) => {
        if (alive) setPagosActivos(d.pagosActivos === true);
      })
      .catch(() => {
        if (alive) setPagosActivos(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (user?.email) setEmail((e) => e || user.email!);
  }, [user]);

  async function token(): Promise<string | null> {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  }

  async function apuntarse(e: React.FormEvent) {
    e.preventDefault();
    setOcupado(true);
    setError("");
    setMensaje("");
    try {
      const t = await token();
      const res = await fetch("/api/premium/lista-espera", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(t ? { Authorization: `Bearer ${t}` } : {}),
        },
        body: JSON.stringify({ email: email.trim(), consentimiento, website: "" }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "No se pudo guardar tu correo.");
      setMensaje(
        `Ya estás en la lista de espera. Te avisaremos en ${PREMIUM.activacion}, cuando Ciudadano de Oro se active.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Algo no ha funcionado. Inténtalo de nuevo.");
    } finally {
      setOcupado(false);
    }
  }

  async function suscribirse() {
    setOcupado(true);
    setError("");
    try {
      const t = await token();
      if (!t) throw new Error("Inicia sesión con tu cuenta gratuita antes de suscribirte.");
      const res = await fetch("/api/premium/checkout", {
        method: "POST",
        headers: { Authorization: `Bearer ${t}` },
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "No se pudo iniciar el pago.");
      window.location.href = data.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Algo no ha funcionado. Inténtalo de nuevo.");
      setOcupado(false);
    }
  }

  if (premium) {
    return (
      <div className="rounded-2xl border border-[#d4af37] bg-[#d4af37]/10 p-5" role="status">
        <p className="font-[family-name:var(--font-display)] text-xl font-bold uppercase text-[#f0d98c]">
          ◆ Eres Ciudadano de Oro
        </p>
        <p className="mt-2 leading-relaxed text-stone-200">
          Tu suscripción está activa
          {periodoFin
            ? ` hasta el ${new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric" }).format(new Date(periodoFin))}, y se renueva automáticamente salvo que la canceles`
            : ""}
          . Disfruta de puntos dobles, Cámara Alta, sin anuncios y todo lo demás.
        </p>
      </div>
    );
  }

  if (pagosActivos) {
    return (
      <div>
        {user ? (
          <button
            type="button"
            onClick={suscribirse}
            disabled={ocupado}
            className="btn-gold min-h-12 rounded-full px-8 text-lg disabled:opacity-60"
          >
            {ocupado ? "Abriendo pago seguro…" : `Hazte Ciudadano de Oro · ${PREMIUM.precio}/${PREMIUM.periodo}`}
          </button>
        ) : (
          <Link href="/cuenta" className="btn-gold inline-flex min-h-12 items-center rounded-full px-8 text-lg">
            Crea tu cuenta y hazte de Oro
          </Link>
        )}
        <p className="mt-3 text-sm text-stone-400">
          Pago seguro con Stripe. Sin permanencia: cancela cuando quieras y sigues siendo de Oro hasta
          el fin del periodo pagado.
        </p>
        {error && <p className="mt-3 text-red-300" role="alert">{error}</p>}
      </div>
    );
  }

  // Pagos aún no activados: lista de espera real.
  return (
    <form onSubmit={apuntarse} className="grid gap-3" aria-label="Lista de espera de Ciudadano de Oro">
      <p className="leading-relaxed text-stone-200">
        <strong className="text-[#f0d98c]">Se activa en {PREMIUM.activacion}</strong>, con el dominio
        propio de la República. Déjanos tu correo y serás de las primeras personas en poder hacerte
        Ciudadano de Oro por {PREMIUM.precio}/{PREMIUM.periodo}. Sin pago ahora y sin compromiso.
      </p>
      <div className="flex flex-wrap gap-3">
        <label className="sr-only" htmlFor={compacto ? "espera-email-compacto" : "espera-email"}>
          Tu correo electrónico
        </label>
        <input
          id={compacto ? "espera-email-compacto" : "espera-email"}
          type="email"
          required
          maxLength={120}
          placeholder="tu@correo.es"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-h-12 min-w-0 flex-1 rounded-full border border-[#2a2a30] bg-[#0b0b0d] px-5 text-white placeholder:text-stone-500"
        />
        <button type="submit" disabled={ocupado} className="btn-gold min-h-12 rounded-full px-7 disabled:opacity-60">
          {ocupado ? "Guardando…" : "Quiero ser de Oro"}
        </button>
      </div>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-relaxed text-stone-300">
        <input
          type="checkbox"
          checked={consentimiento}
          onChange={(e) => setConsentimiento(e.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 accent-[#d4af37]"
        />
        <span>
          Acepto que La República del Fútbol guarde mi correo solo para avisarme de la activación de
          Ciudadano de Oro. Puedo pedir su borrado cuando quiera.
        </span>
      </label>
      {mensaje && <p className="text-green-400" role="status">{mensaje}</p>}
      {error && <p className="text-red-300" role="alert">{error}</p>}
    </form>
  );
}
