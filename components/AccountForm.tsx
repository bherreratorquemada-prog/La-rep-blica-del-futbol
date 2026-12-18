"use client";
import { useState } from "react";
import Link from "next/link";
import { getSupabase, supabaseConfigured, useSession, authErrorEs } from "@/lib/supabase";

const input =
  "mt-1 w-full rounded-xl border border-[#2a2a30] bg-[#0b0b0d] px-4 py-3 text-white placeholder:text-stone-500";

export default function AccountForm() {
  const { loading, user, alias } = useSession();
  const [mode, setMode] = useState<"entrar" | "registro">("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [plan, setPlan] = useState<"gratis"|"oro">("gratis");
  const [promocionesEmail, setPromocionesEmail] = useState(false);

  if (!supabaseConfigured) {
    return (
      <div className="card p-6">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Cuentas en preparación</h2>
        <p className="mt-3 leading-relaxed text-stone-300">
          Las cuentas de usuario están casi listas, pero aún no están activadas en esta versión de la web.
          Mientras tanto, tu perfil de <Link href="/mi-republica" className="font-semibold text-[#f0d98c]">Mi República</Link> sigue
          funcionando en tu dispositivo, sin registro.
        </p>
      </div>
    );
  }

  if (loading) {
    return <div className="card p-6" role="status">Comprobando tu sesión…</div>;
  }

  if (user) {
    return (
      <div className="card p-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">Sesión iniciada</p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold">
          {alias || "Ciudadano de la República"}
        </h2>
        <p className="mt-2 text-stone-300">
          Has entrado como <strong className="text-stone-100">{user.email}</strong>. Tu alias y tu equipo
          favorito se sincronizan entre tus dispositivos desde{" "}
          <Link href="/mi-republica" className="font-semibold text-[#f0d98c]">Mi República</Link>, y ya puedes
          comentar en los artículos.
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          <Link href="/mi-republica" className="btn-gold inline-flex min-h-12 items-center rounded-full px-6">
            Ir a Mi República →
          </Link>
          <button
            type="button"
            className="min-h-12 rounded-full border border-[#2a2a30] px-6 font-semibold text-stone-100 hover:border-[#d4af37]/60"
            onClick={async () => {
              setBusy(true);
              await getSupabase()?.auth.signOut();
              setBusy(false);
              setNotice("Sesión cerrada. Hasta pronto.");
            }}
            disabled={busy}
          >
            Cerrar sesión
          </button>
        </div>
        {notice && <p className="mt-4 text-green-400" role="status">{notice}</p>}
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    setBusy(true);
    setError("");
    setNotice("");
    if (mode === "registro") {
      const { data, error: err } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/cuenta`,
          data: {
            plan_elegido: plan,
            promociones_email: promocionesEmail,
            promociones_email_fecha: new Date().toISOString(),
            promociones_email_version: "2026-12-18-v1",
          },
        },
      });
      if (err) setError(authErrorEs(err.message));
      else if (data.session) {
        // Copia consultable en profiles; el consentimiento ya queda guardado
        // en los metadatos de Auth aunque esta copia aún no esté migrada.
        await supabase.from("profiles").upsert({
          id: data.session.user.id,
          promociones_email: promocionesEmail,
          promociones_email_fecha: new Date().toISOString(),
          promociones_email_version: "2026-12-18-v1",
          updated_at: new Date().toISOString(),
        });
        if(plan==="oro"){window.location.href="/premium";return;}
        setNotice("Cuenta creada y sesión iniciada. Bienvenido a la República.");
      }
      else setNotice("Cuenta creada. Te hemos enviado un correo de confirmación: ábrelo y pulsa el enlace para activar tu cuenta, y luego inicia sesión aquí.");
    } else {
      const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (err) setError(authErrorEs(err.message));
      else setNotice("Sesión iniciada. Bienvenido de nuevo.");
    }
    setBusy(false);
  }

  async function resetPassword() {
    const supabase = getSupabase();
    if (!supabase) return;
    if (!email.trim()) {
      setError("Escribe primero tu correo y luego pulsa «He olvidado mi contraseña».");
      return;
    }
    setBusy(true);
    setError("");
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/cuenta`,
    });
    setBusy(false);
    if (err) setError(authErrorEs(err.message));
    else setNotice("Si ese correo tiene cuenta, te llegará un mensaje para crear una contraseña nueva.");
  }

  return (
    <div className="card p-6">
      <div className="flex gap-2" role="tablist" aria-label="Entrar o crear cuenta">
        {([["entrar", "Iniciar sesión"], ["registro", "Crear cuenta"]] as const).map(([m, label]) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => { setMode(m); setError(""); setNotice(""); }}
            className={`min-h-11 rounded-full px-5 font-semibold transition ${mode === m ? "bg-[#d4af37]/15 text-[#f0d98c]" : "text-stone-300 hover:text-[#f0d98c]"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mt-4 leading-relaxed text-stone-300">
        {mode === "registro"
          ? "Regístrate con tu correo y una contraseña única para esta web para votar e interactuar. Elige gratis u Oro; te enviaremos confirmación."
          : "Entra con tu correo y contraseña para recuperar tu perfil sincronizado y comentar en los artículos."}
      </p>
      <form onSubmit={submit} className="mt-6 grid gap-4">
        <label className="text-sm font-medium">
          Correo electrónico
          <input
            className={input}
            type="email"
            required
            autoComplete="email"
            placeholder="tu@correo.es"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="text-sm font-medium">
          Contraseña
          <input
            className={input}
            type="password"
            required
            minLength={6}
            autoComplete={mode === "registro" ? "new-password" : "current-password"}
            placeholder="Al menos 6 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {mode === "registro" && <fieldset className="grid gap-2"><legend className="font-semibold">Elige tu plan</legend><label className="rounded-xl border border-[#2a2a30] p-4"><input type="radio" name="plan" checked={plan==="gratis"} onChange={()=>setPlan("gratis")} /> Ciudadano gratis — votar, quiniela y comentar</label><label className="rounded-xl border border-[#d4af37]/60 p-4"><input type="radio" name="plan" checked={plan==="oro"} onChange={()=>setPlan("oro")} /> Ciudadano de Oro 4,99 €/mes — todo lo gratis y ventajas premium (se activa en enero, hoy no se cobra)</label></fieldset>}
        {mode === "registro" && (
          <label className="flex items-start gap-2 px-1 text-[11px] leading-snug text-stone-400">
            <input
              type="checkbox"
              className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#d4af37]"
              checked={promocionesEmail}
              onChange={(e) => setPromocionesEmail(e.target.checked)}
            />
            <span>
              Quiero recibir promociones por correo electrónico (opcional): actualizaciones, novedades y
              ofertas de La República del Fútbol. Puedes retirar este consentimiento cuando quieras; no es
              necesario para crear tu cuenta.
            </span>
          </label>
        )}
        {error && <p className="text-red-300" role="alert">{error}</p>}
        {notice && <p className="text-green-400" role="status">{notice}</p>}
        <button type="submit" disabled={busy} className="btn-gold min-h-12 rounded-full px-6 disabled:opacity-60">
          {busy ? "Un momento…" : mode === "registro" ? "Crear mi cuenta" : "Iniciar sesión"}
        </button>
      </form>
      {mode === "entrar" && (
        <button
          type="button"
          onClick={resetPassword}
          disabled={busy}
          className="mt-4 min-h-11 text-sm text-stone-400 underline decoration-dotted hover:text-[#f0d98c]"
        >
          He olvidado mi contraseña
        </button>
      )}
      <p className="mt-4 text-sm leading-relaxed text-stone-400">
        Al crear tu cuenta aceptas los <Link href="/terminos" className="underline">términos</Link> y la{" "}
        <Link href="/privacidad" className="underline">política de privacidad</Link>. Tu contraseña la gestiona
        Supabase de forma segura; nunca la vemos ni la guardamos en la web.
      </p>
    </div>
  );
}
