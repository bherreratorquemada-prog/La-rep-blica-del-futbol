"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Crest from "./Crest";
import { nav } from "@/lib/site";
import { supabaseConfigured, useSession } from "@/lib/supabase";

function AccountLink({ onClick, className }: { onClick?: () => void; className: string }) {
  const { user, alias } = useSession();
  if (!supabaseConfigured) return null;
  return (
    <Link href="/cuenta" onClick={onClick} className={className} aria-label={user ? "Tu cuenta" : "Acceder a tu cuenta"}>
      {user ? (alias || "Mi cuenta") : "Acceder"}
    </Link>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [masOpen, setMasOpen] = useState(false);
  // Escritorio: secciones principales visibles y el resto en «Más»,
  // para que la cabecera no sature. En móvil se listan todas.
  const principales = nav.filter((i) =>
    ["/", "/parlamento", "/quiniela", "/predicciones", "/ranking", "/resultados", "/articulos", "/mi-republica"].includes(i.href)
  );
  const resto = nav.filter((i) => !principales.some((p) => p.href === i.href));
  return (
    <header className="sticky top-0 z-40 border-b border-[#2a2a30] bg-[#0b0b0d]/92 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3" aria-label="La República del Fútbol, inicio">
          <Crest />
          <span className="leading-none">
            <span className="block font-[family-name:var(--font-display)] text-lg font-bold tracking-wide sm:text-xl">
              LA REPÚBLICA <span className="gold-text">DEL FÚTBOL</span>
            </span>
            <span className="mt-1 block text-[11px] uppercase tracking-[0.22em] text-stone-400">Primera · Segunda · Afición</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegación principal">
          {principales.map((item) => (
            <Link key={item.href} href={item.href}
              className={`rounded-full px-3 py-2 text-sm font-medium transition hover:text-[#f0d98c] ${pathname === item.href ? "bg-[#d4af37]/15 text-[#f0d98c]" : "text-stone-200"}`}>
              {item.label}
            </Link>
          ))}
          <div className="relative">
            <button type="button" onClick={() => setMasOpen(!masOpen)} aria-expanded={masOpen} aria-haspopup="true"
              className={`min-h-11 rounded-full px-3 py-2 text-sm font-medium transition hover:text-[#f0d98c] ${resto.some((i) => i.href === pathname) ? "bg-[#d4af37]/15 text-[#f0d98c]" : "text-stone-200"}`}>
              Más ▾
            </button>
            {masOpen && (
              <ul className="absolute right-0 top-full z-50 mt-2 grid min-w-56 gap-1 rounded-2xl border border-[#2a2a30] bg-[#0b0b0d] p-2 shadow-xl" aria-label="Más secciones">
                {resto.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={() => setMasOpen(false)}
                      className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${pathname === item.href ? "bg-[#d4af37]/15 text-[#f0d98c]" : "text-stone-200 hover:text-[#f0d98c]"}`}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <AccountLink className={`rounded-full border border-[#d4af37]/50 px-4 py-2 text-sm font-semibold text-[#f0d98c] transition hover:bg-[#d4af37]/15 ${pathname === "/cuenta" ? "bg-[#d4af37]/15" : ""}`} />
        </nav>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Abrir o cerrar menú"
          className="min-h-11 min-w-11 rounded-lg border border-[#2a2a30] px-3 text-xl lg:hidden">☰</button>
      </div>
      {open && (
        <nav className="border-t border-[#2a2a30] px-4 py-3 lg:hidden" aria-label="Navegación móvil">
          <ul className="grid gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => setOpen(false)}
                  className={`block rounded-lg px-3 py-3 font-medium ${pathname === item.href ? "bg-[#d4af37]/15 text-[#f0d98c]" : "text-stone-100"}`}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <AccountLink onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-3 font-semibold text-[#f0d98c]" />
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
