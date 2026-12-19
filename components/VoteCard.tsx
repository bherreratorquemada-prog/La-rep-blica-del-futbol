"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { Poll } from "@/lib/polls";
import { recordVote } from "@/lib/activity";
import { awardPoints } from "@/lib/puntos";
import { PUNTOS } from "@/lib/juegos";
import { usePremium } from "@/lib/premium";
import { getSupabase, useSession } from "@/lib/supabase";
import Link from "next/link";
import PremiumGate from "./PremiumGate";
import Compartir from "./Compartir";

type Result = { tally: Record<string, number>; total: number; shared: boolean };

export default function VoteCard({ poll, kicker = "Parlamento · Votación activa" }: { poll: Poll; kicker?: string }) {
  const [voted, setVoted] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const pathname = usePathname() ?? "/";
  const autoSent = useRef(false);
  const { premium } = usePremium(); const {user}=useSession();
  const bloqueada = Boolean(poll.premium && !premium);

  useEffect(() => {
    const saved = window.localStorage.getItem(`lrf-voto-${poll.id}`);
    if (saved && poll.options.some((o) => o.id === saved)) setVoted(saved);
    else {
      const pendiente = window.localStorage.getItem(`lrf-voto-pendiente-${poll.id}`);
      if (pendiente && poll.options.some((o) => o.id === pendiente)) setPending(pendiente);
    }
    fetch(`/api/votos?poll=${encodeURIComponent(poll.id)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d) => setResult({ tally: d.tally, total: d.total, shared: d.shared }))
      .catch(() => setError("No se pudieron cargar los resultados ahora mismo."));
  }, [poll]);

  async function vote(optionId: string) {
    if (voted || sending) return;
    setSending(true);
    setError(null);
    try {
      const supabase = getSupabase();
      const { data: sesion } = supabase
        ? await supabase.auth.getSession()
        : { data: { session: null } };
      const token = sesion.session?.access_token;
      const r = await fetch("/api/votos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ poll: poll.id, option: optionId }),
      });
      if (!r.ok) {
        const d = (await r.json().catch(() => ({}))) as { error?: string };
        throw new Error(d.error ?? "");
      }
      const d = await r.json();
      setResult({ tally: d.tally, total: d.total, shared: d.shared });
      setVoted(optionId);
      setPending(null);
      window.localStorage.setItem(`lrf-voto-${poll.id}`, optionId);
      window.localStorage.removeItem(`lrf-voto-pendiente-${poll.id}`);
      recordVote(poll.id);
      void awardPoints(`voto-${poll.id}`, PUNTOS.voto);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "No se pudo registrar tu voto. Inténtalo de nuevo."
      );
    } finally {
      setSending(false);
    }
  }

  function elegir(optionId: string) {
    if (voted || sending || bloqueada) return;
    if (user) { void vote(optionId); return; }
    // Voto pendiente: se guarda en este navegador y solo entra en el
    // recuento cuando la persona crea su cuenta o inicia sesión.
    setPending(optionId);
    setError(null);
    try { window.localStorage.setItem(`lrf-voto-pendiente-${poll.id}`, optionId); } catch { /* sin almacenamiento */ }
  }

  // Al volver con sesión, el voto pendiente se envía solo.
  useEffect(() => {
    if (user && pending && !voted && !bloqueada && !autoSent.current) {
      autoSent.current = true;
      void vote(pending);
    }
    // vote usa el estado actual; autoSent evita el doble envío.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, pending, voted, bloqueada]);

  // En la votación de Oro el resultado real se ve siempre; votar es premium.
  const totalVisible = Boolean(result && result.total > 20);
  const showResults = Boolean(result && totalVisible && (voted || pending || poll.premium));
  return (
    <div className="card p-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">{kicker}</p>
      <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">{poll.question}</h3>
      <div className="mt-5 grid gap-3">
        {poll.options.map((o) => {
          const votes = result?.tally[o.id] ?? 0;
          const pct = result && result.total > 0 ? Math.round((votes / result.total) * 100) : 0;
          return (
            <button key={o.id} type="button" disabled={!!voted || sending || bloqueada} onClick={() => elegir(o.id)}
              className="relative min-h-12 overflow-hidden rounded-xl border border-[#2a2a30] text-left transition enabled:hover:border-[#d4af37]"
              aria-pressed={voted === o.id || pending === o.id}>
              {showResults && <span className="absolute inset-y-0 left-0 bg-[#d4af37]/20" style={{ width: `${pct}%` }} aria-hidden="true" />}
              <span className="relative flex items-center justify-between px-4 py-3 font-medium">
                <span>{o.label}{voted === o.id || pending === o.id ? " ✓" : ""}</span>
                {showResults && <span className="font-bold text-[#f0d98c]">{pct}%</span>}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-stone-400" role="status">
        {error
          ? error
          : voted
            ? result
              ? totalVisible
                ? `Voto registrado. ${result.total.toLocaleString("es-ES")} votos de lectores${result.shared ? "" : " en esta sesión del servidor (recuento aún no permanente)"}.`
                : "Voto registrado. Sé de los primeros ciudadanos en votar."
              : "Voto registrado. Cargando resultados…"
            : pending && !user
              ? "Tu elección está guardada en este navegador. Aún no cuenta en el recuento."
              : result
              ? bloqueada
                ? totalVisible
                  ? `${result.total.toLocaleString("es-ES")} votos de Ciudadanos de Oro. El resultado es público; votar es exclusivo de la suscripción.`
                  : "Sé de los primeros Ciudadanos de Oro en votar. El resultado es público; votar es exclusivo de la suscripción."
                : totalVisible
                  ? `${result.total.toLocaleString("es-ES")} votos de lectores. Elige una opción.`
                  : "Sé de los primeros ciudadanos en votar. Elige tu bando."
              : "Cargando votación…"}
      </p>
      {!user && !bloqueada && pending && (
        <div className="mt-5 rounded-xl border border-[#d4af37]/40 bg-[#d4af37]/10 p-4">
          <p className="font-semibold text-white">Tu voto está listo, falta un paso</p>
          <p className="mt-1 text-sm leading-relaxed text-stone-300">
            Crea tu cuenta gratis en 10 segundos para que tu voto cuente y sumes tus primeros 5 puntos.
            Con tu cuenta entras en el ranking y tu quiniela entra en la clasificación.
          </p>
          <p className="mt-3 flex flex-wrap items-center gap-3">
            <Link href={`/cuenta?volver=${encodeURIComponent(pathname)}&motivo=voto`} className="btn-gold inline-flex min-h-12 items-center rounded-full px-6">Crear mi cuenta y votar →</Link>
            <Link href={`/cuenta?volver=${encodeURIComponent(pathname)}&motivo=voto&modo=entrar`} className="text-sm font-semibold text-[#f0d98c] underline">¿Ya tienes cuenta? Inicia sesión</Link>
          </p>
        </div>
      )}
      {!user && !bloqueada && !pending && <p className="mt-4 text-sm text-stone-400">Elige una opción: tu voto contará al crear tu cuenta gratis.</p>}
      {bloqueada && user && (
        <div className="mt-5">
          <PremiumGate
            compacto
            titulo="Vota en la gran decisión de Oro"
            descripcion="Las votaciones exclusivas deciden el rumbo de la República y su resultado se publica en portada. Solo votan los Ciudadanos de Oro."
          />
        </div>
      )}
      <Compartir
        className="mt-5 border-t border-[#2a2a30] pt-4"
        texto={`${poll.question} Vota en La República del Fútbol:`}
      />
    </div>
  );
}
