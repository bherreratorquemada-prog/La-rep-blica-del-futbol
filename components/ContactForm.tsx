"use client";
import { useState } from "react";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get("name") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      message: String(form.get("message") ?? "").trim(),
      website: String(form.get("website") ?? ""), // honeypot antispam
    };
    if (payload.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email) || payload.message.length < 10) {
      setStatus("error"); setMessage("Revisa los campos: nombre, email válido y mensaje de al menos 10 caracteres."); return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contacto", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "No se pudo enviar.");
      setStatus("ok"); setMessage("Mensaje recibido (demo: aún no se envía a ningún buzón real).");
      e.currentTarget.reset();
    } catch (err) {
      setStatus("error"); setMessage(err instanceof Error ? err.message : "Error inesperado.");
    }
  }

  const input = "mt-1 w-full rounded-xl border border-[#2a2a30] bg-[#0b0b0d] px-4 py-3 text-white placeholder:text-stone-500";
  return (
    <form onSubmit={onSubmit} noValidate className="card grid gap-4 p-6" aria-label="Formulario de contacto de demostración">
      <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold">Escríbenos</h3>
      <label className="text-sm font-medium">Nombre
        <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={input} placeholder="Tu nombre" /></label>
      <label className="text-sm font-medium">Email
        <input name="email" type="email" required maxLength={120} autoComplete="email" className={input} placeholder="tu@email.com" /></label>
      <label className="text-sm font-medium">Mensaje
        <textarea name="message" required minLength={10} maxLength={2000} rows={4} className={input} placeholder="Cuéntanos tu propuesta para la República…" /></label>
      <label className="hidden" aria-hidden="true">No rellenes este campo
        <input name="website" tabIndex={-1} autoComplete="off" /></label>
      <button type="submit" disabled={status === "sending"} className="btn-gold min-h-12 rounded-full px-6 disabled:opacity-60">
        {status === "sending" ? "Enviando…" : "Enviar mensaje"}
      </button>
      {message && <p role="status" className={status === "ok" ? "text-green-400" : "text-red-300"}>{message}</p>}
    </form>
  );
}
