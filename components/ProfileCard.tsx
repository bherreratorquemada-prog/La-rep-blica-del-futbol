"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getProfile, saveProfile, getActivity, badges, clearLocalData,
  type Profile, type Activity,
} from "@/lib/activity";
import { teams, teamById } from "@/lib/teams";
import TeamBadge from "@/components/TeamBadge";
import { getSupabase, supabaseConfigured, useSession } from "@/lib/supabase";
import { usePremium } from "@/lib/premium";
import InsigniaOro from "./InsigniaOro";

export default function ProfileCard() {
  const { user } = useSession();
  const { premium } = usePremium();
  const [profile, setProfile] = useState<Profile>({ alias: "", equipo: "" });
  const [activity, setActivity] = useState<Activity | null>(null);
  const [saved, setSaved] = useState(false);
  const [syncError, setSyncError] = useState(false);

  useEffect(() => {
    const load = () => { setProfile(getProfile()); setActivity(getActivity()); };
    load();
    window.addEventListener("lrf:actividad", load);
    return () => window.removeEventListener("lrf:actividad", load);
  }, []);

  // Con sesión, el perfil sincronizado manda: se lee de Supabase y se
  // refleja también en local para insignias y uso sin conexión.
  useEffect(() => {
    if (!user) return;
    const supabase = getSupabase();
    if (!supabase) return;
    let alive = true;
    supabase
      .from("profiles")
      .select("alias, equipo_favorito")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!alive || !data) return;
        const synced: Profile = { alias: data.alias ?? "", equipo: data.equipo_favorito ?? "" };
        if (synced.alias || synced.equipo) {
          setProfile(synced);
          saveProfile(synced);
        }
      });
    return () => { alive = false; };
  }, [user]);

  const input = "mt-1 w-full rounded-xl border border-[#2a2a30] bg-[#0b0b0d] px-4 py-3 text-white placeholder:text-stone-500";
  const myBadges = activity ? badges(profile, activity, premium) : [];
  const earned = myBadges.filter((b) => b.earned).length;
  const team = profile.equipo ? teamById(profile.equipo) : undefined;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const clean = { alias: profile.alias.trim().slice(0, 40), equipo: profile.equipo };
    saveProfile(clean);
    setSyncError(false);
    if (user) {
      const supabase = getSupabase();
      const { error } = supabase
        ? await supabase.from("profiles").upsert({
            id: user.id,
            alias: clean.alias || null,
            equipo_favorito: clean.equipo || null,
            updated_at: new Date().toISOString(),
          })
        : { error: new Error("sin cliente") };
      if (error) setSyncError(true);
      else window.dispatchEvent(new Event("lrf:perfil-sincronizado"));
    }
    setSaved(true);
  }

  return (
    <div className="grid gap-6">
      <article className={`card p-6 ${premium ? "border-2 border-[#d4af37] shadow-[0_0_40px_rgba(212,175,55,0.25)]" : ""}`}>
        <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">
          Tu perfil {premium && <InsigniaOro />}
        </p>
        <h2 className="mt-2 flex items-center gap-3 font-[family-name:var(--font-display)] text-3xl font-semibold">
          {team && (
            <TeamBadge name={team.name} badge={team.badge} size={44} />
          )}
          <span className={premium ? "gold-text" : ""}>{profile.alias || "Ciudadano de la República"}</span>
        </h2>
        <p className="mt-2 text-stone-300">
          {team ? <>Afición: <strong className="text-[#f0d98c]">{team.name}</strong> ({team.division} División)</> : "Elige tu equipo favorito y haz tuya la República."}
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-4 text-center sm:grid-cols-4">
          <div className="rounded-xl border border-[#2a2a30] p-4"><dt className="text-xs uppercase tracking-wider text-stone-400">Votos</dt><dd className="mt-1 text-2xl font-bold text-[#f0d98c]">{activity?.votos.length ?? 0}</dd></div>
          <div className="rounded-xl border border-[#2a2a30] p-4"><dt className="text-xs uppercase tracking-wider text-stone-400">Insignias</dt><dd className="mt-1 text-2xl font-bold text-[#f0d98c]">{earned}/{myBadges.length}</dd></div>
          <div className="rounded-xl border border-[#2a2a30] p-4"><dt className="text-xs uppercase tracking-wider text-stone-400">Récord trivia</dt><dd className="mt-1 text-2xl font-bold text-[#f0d98c]">{activity && activity.quiz.totalPreguntas ? `${activity.quiz.mejor}/${activity.quiz.totalPreguntas}` : "—"}</dd></div>
          <div className="rounded-xl border border-[#2a2a30] p-4"><dt className="text-xs uppercase tracking-wider text-stone-400">Artículos leídos</dt><dd className="mt-1 text-2xl font-bold text-[#f0d98c]">{activity?.articulos.length ?? 0}</dd></div>
        </dl>
        {user ? (
          <p className="mt-5 text-sm leading-relaxed text-stone-400">
            Tienes sesión iniciada: tu alias y tu equipo favorito se <strong className="text-stone-200">sincronizan
            entre tus dispositivos</strong>. Tus votos, tu récord del Laboratorio, los artículos leídos y tus
            insignias siguen guardándose solo en este dispositivo.
          </p>
        ) : (
          <p className="mt-5 text-sm leading-relaxed text-stone-400">
            Tu perfil se guarda solo en este dispositivo.{" "}
            {supabaseConfigured ? (
              <>Si creas una <Link href="/cuenta" className="font-semibold text-[#f0d98c]">cuenta gratuita</Link>,
              tu alias y tu equipo se sincronizarán entre dispositivos y podrás comentar en los artículos.</>
            ) : (
              <>Tus votos, tu récord del Laboratorio y los artículos que lees alimentan tus insignias automáticamente.</>
            )}
          </p>
        )}
        <form onSubmit={save} className="mt-6 grid gap-4">
          <label className="text-sm font-medium">Alias
            <input className={input} maxLength={40} placeholder="Tu alias de ciudadano" value={profile.alias}
              onChange={(e) => { setProfile({ ...profile, alias: e.target.value }); setSaved(false); }} /></label>
          <label className="text-sm font-medium">Equipo favorito
            <select className={`${input} min-h-12`} value={profile.equipo}
              onChange={(e) => { setProfile({ ...profile, equipo: e.target.value }); setSaved(false); }}>
              <option value="">Elige un equipo…</option>
              {(["Primera", "Segunda"] as const).map((div) => (
                <optgroup key={div} label={`${div} División`}>
                  {teams.filter((t) => t.division === div).map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </optgroup>
              ))}
            </select></label>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" className="btn-gold min-h-12 rounded-full px-6">Guardar perfil</button>
            {saved && !syncError && (
              <p className="text-green-400" role="status">
                {user ? "Perfil guardado y sincronizado." : "Perfil guardado en tu dispositivo."}
              </p>
            )}
            {saved && syncError && (
              <p className="text-red-300" role="alert">Guardado en este dispositivo, pero no se pudo sincronizar. Inténtalo de nuevo.</p>
            )}
          </div>
        </form>
      </article>

      <article className="card p-6">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold uppercase">Tus insignias</h2>
        <ul className="mt-5 grid gap-3">
          {myBadges.map((b) => (
            <li key={b.id} className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${b.earned ? "border-[#d4af37]/60 bg-[#d4af37]/10" : "border-[#2a2a30] opacity-70"}`}>
              <span aria-hidden="true" className="mt-0.5 text-lg">{b.earned ? "🏅" : "🔒"}</span>
              <span>
                <strong className={b.earned ? "text-[#f0d98c]" : "text-stone-200"}>{b.name}</strong>
                <span className="block text-sm text-stone-400">{b.desc}{b.earned ? " Conseguida." : ""}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-4 text-sm">
          <Link href="/parlamento" className="inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">Votar en el Parlamento →</Link>
          <Link href="/laboratorio" className="inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">Jugar en el Laboratorio →</Link>
          <Link href="/articulos" className="inline-flex min-h-11 items-center font-semibold text-[#f0d98c]">Leer artículos →</Link>
        </div>
        <button type="button" onClick={() => { clearLocalData(); setSaved(false); }}
          className="mt-4 min-h-11 text-sm text-stone-400 underline decoration-dotted hover:text-red-300">
          Borrar mi perfil y mi actividad de este dispositivo
        </button>
      </article>
    </div>
  );
}
