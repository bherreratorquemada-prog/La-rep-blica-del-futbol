"use client";
import Link from "next/link";
import Crest from "./Crest";
import { nav, site } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#2a2a30] bg-[#08080a]">
      <div className="gold-line" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3"><Crest size={40} />
            <p className="font-[family-name:var(--font-display)] text-lg font-bold">LA REPÚBLICA <span className="gold-text">DEL FÚTBOL</span></p>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-stone-400">{site.slogan}. Proyecto independiente de aficionados, sin afiliación con clubes ni ligas.</p>
        </div>
        <nav aria-label="Secciones">
          <h2 className="font-[family-name:var(--font-display)] uppercase tracking-wider text-[#f0d98c]">Secciones</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
            {nav.map((i) => <li key={i.href}><Link className="text-stone-300 hover:text-[#f0d98c]" href={i.href}>{i.label}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label="Información legal">
          <h2 className="font-[family-name:var(--font-display)] uppercase tracking-wider text-[#f0d98c]">Legal</h2>
          <ul className="mt-4 grid gap-2 text-sm">
            <li><Link className="text-stone-300 hover:text-[#f0d98c]" href="/contacto">Contacto</Link></li>
            <li><Link className="text-stone-300 hover:text-[#f0d98c]" href="/privacidad">Política de privacidad</Link></li>
            <li><Link className="text-stone-300 hover:text-[#f0d98c]" href="/terminos">Términos y condiciones</Link></li>
            <li><Link className="text-stone-300 hover:text-[#f0d98c]" href="/cookies">Política de cookies</Link></li>
            <li>
              <button type="button" className="text-stone-300 underline decoration-dotted hover:text-[#f0d98c]"
                onClick={() => window.dispatchEvent(new Event("lrf:open-cookies"))}>
                Configurar cookies
              </button>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-[#2a2a30] px-4 py-5 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} La República del Fútbol. Artículos editoriales originales, votaciones reales de lectores y datos reales de liga de Primera y Segunda División.
      </div>
    </footer>
  );
}
