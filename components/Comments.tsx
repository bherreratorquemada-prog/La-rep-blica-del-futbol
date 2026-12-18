"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase, supabaseConfigured, useSession } from "@/lib/supabase";
import { awardPoints } from "@/lib/puntos";
import { PUNTOS } from "@/lib/juegos";
import { premiumUserIds } from "@/lib/premium";
import InsigniaOro from "./InsigniaOro";

type Comment = {
  id: string;
  article_slug: string;
  user_id: string;
  alias: string | null;
  body: string;
  created_at: string;
};

const dateFmt = new Intl.DateTimeFormat("es-ES", {
  day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
});

export default function Comments({ slug }: { slug: string }) {
  const { user, alias } = useSession();
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [oro, setOro] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    const supabase = getSupabase();
    if (!supabase) return;
    const { data, error: err } = await supabase
      .from("comments")
      .select("id, article_slug, user_id, alias, body, created_at")
      .eq("article_slug", slug)
      .order("created_at", { ascending: true })
      .limit(200);
    if (err) setLoadError(true);
    else {
      const lista = (data as Comment[]) ?? [];
      setComments(lista);
      // Insignia dorada: qué autores son Ciudadanos de Oro (vista pública).
      void premiumUserIds(lista.map((c) => c.user_id)).then(setOro);
    }
  }, [slug]);

  useEffect(() => { load(); }, [load]);

  if (!supabaseConfigured) return null;

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    const text = body.trim();
    if (!supabase || !user || !text) return;
    if (text.length > 1000) {
      setError("El comentario es demasiado largo: máximo 1000 caracteres.");
      return;
    }
    setBusy(true);
    setError("");
    const { data: creado, error: err } = await supabase.from("comments").insert({
      article_slug: slug,
      user_id: user.id,
      alias: alias || "Ciudadano de la República",
      body: text,
    }).select("id").single();
    setBusy(false);
    if (err) setError("No se pudo publicar el comentario. Inténtalo de nuevo.");
    else {
      if (creado?.id) void awardPoints(`comentario-${creado.id}`, PUNTOS.comentario);
      setBody("");
      load();
    }
  }

  async function remove(id: string) {
    const supabase = getSupabase();
    if (!supabase) return;
    const { error: err } = await supabase.from("comments").delete().eq("id", id);
    if (!err) setComments((cs) => (cs ? cs.filter((c) => c.id !== id) : cs));
  }

  return (
    <section className="mx-auto max-w-3xl px-4 pb-14 sm:px-6" aria-labelledby="comentarios">
      <h2 id="comentarios" className="font-[family-name:var(--font-display)] text-3xl font-bold uppercase">
        Comentarios{comments ? ` (${comments.length})` : ""}
      </h2>
      <div className="gold-line mt-4 max-w-md" aria-hidden="true" />

      {loadError ? (
        <p className="mt-6 text-stone-300">No se han podido cargar los comentarios ahora mismo. Recarga la página en un momento.</p>
      ) : comments === null ? (
        <p className="mt-6 text-stone-400" role="status">Cargando comentarios…</p>
      ) : comments.length === 0 ? (
        <p className="mt-6 text-stone-300">Sé la primera persona en comentar este artículo.</p>
      ) : (
        <ul className="mt-6 grid gap-4">
          {comments.map((c) => (
            <li key={c.id} className="card p-5">
              <p className="flex flex-wrap items-baseline gap-x-3">
                <strong className={oro.has(c.user_id) ? "gold-text" : "text-[#f0d98c]"}>
                  {c.alias || "Ciudadano de la República"}
                </strong>
                {oro.has(c.user_id) && <InsigniaOro />}
                <time dateTime={c.created_at} className="text-sm text-stone-400">
                  {dateFmt.format(new Date(c.created_at))}
                </time>
              </p>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed text-stone-200">{c.body}</p>
              {user && user.id === c.user_id && (
                <button
                  type="button"
                  onClick={() => remove(c.id)}
                  className="mt-3 min-h-11 text-sm text-stone-400 underline decoration-dotted hover:text-red-300"
                >
                  Borrar mi comentario
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {user ? (
        <form onSubmit={publish} className="mt-8 grid gap-3">
          <label className="text-sm font-medium" htmlFor="nuevo-comentario">
            Tu comentario{alias ? ` como ${alias}` : ""}
          </label>
          <textarea
            id="nuevo-comentario"
            className="w-full rounded-xl border border-[#2a2a30] bg-[#0b0b0d] px-4 py-3 text-white placeholder:text-stone-500"
            rows={4}
            maxLength={1000}
            placeholder="Defiende tu postura, con respeto…"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" disabled={busy || !body.trim()} className="btn-gold min-h-12 rounded-full px-6 disabled:opacity-60">
              {busy ? "Publicando…" : "Publicar comentario"}
            </button>
            <span className="text-sm text-stone-400">{body.length}/1000</span>
          </div>
          {error && <p className="text-red-300" role="alert">{error}</p>}
        </form>
      ) : (
        <p className="mt-8 leading-relaxed text-stone-300">
          Para comentar necesitas una cuenta gratuita.{" "}
          <Link href="/cuenta" className="font-semibold text-[#f0d98c]">Inicia sesión o crea tu cuenta →</Link>
        </p>
      )}
    </section>
  );
}
