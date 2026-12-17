import Link from "next/link";
import Crest from "@/components/Crest";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <div className="flex justify-center"><Crest size={84} /></div>
      <p className="mt-6 font-[family-name:var(--font-display)] text-7xl font-bold"><span className="gold-text">404</span></p>
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold uppercase">Fuera de juego</h1>
      <p className="mx-auto mt-3 max-w-md text-stone-300">Esta página no existe en la República. El árbitro ha pitado y toca volver al centro del campo.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/" className="btn-gold inline-flex min-h-12 items-center rounded-full px-7">Volver al inicio</Link>
        <Link href="/laboratorio" className="inline-flex min-h-12 items-center rounded-full border border-[#d4af37] px-7 font-semibold text-[#f0d98c]">Ir a jugar</Link>
      </div>
    </section>
  );
}
