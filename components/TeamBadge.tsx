"use client";
import { useState } from "react";
import { monogram } from "@/lib/football";
import { badgeForTeamName } from "@/lib/teams";

// Escudo del equipo servido por TheSportsDB. Si no hay URL o la imagen
// falla, se muestra el monograma propio como reserva.
export default function TeamBadge({
  name,
  badge,
  size = 32,
}: {
  name: string;
  badge?: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  const src = badge || badgeForTeamName(name);
  if (!src || failed) {
    return (
      <span
        aria-hidden="true"
        className="flex shrink-0 items-center justify-center rounded-full border border-[#d4af37]/50 bg-[#d4af37]/10 font-bold text-[#f0d98c]"
        style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.34)) }}
      >
        {monogram(name)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`Escudo del ${name}`}
      width={size}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
      className="shrink-0 object-contain"
      style={{ width: size, height: size }}
    />
  );
}
