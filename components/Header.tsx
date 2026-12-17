"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Crest from "./Crest";
import { nav } from "@/lib/site";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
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
          {nav.map((item) => (
            <Link key={item.href} href={item.href}
              className={`rounded-full px-3 py-2 text-sm font-medium transition hover:text-[#f0d98c] ${pathname === item.href ? "bg-[#d4af37]/15 text-[#f0d98c]" : "text-stone-200"}`}>
              {item.label}
            </Link>
          ))}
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
          </ul>
        </nav>
      )}
    </header>
  );
}
