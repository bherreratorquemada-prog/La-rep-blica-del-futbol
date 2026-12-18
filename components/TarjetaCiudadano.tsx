"use client";
// Tarjeta compartible de ciudadano: imagen PNG 1080×1350 generada en el
// navegador con canvas, sin librerías. Nada sale del dispositivo salvo que
// la persona descargue o comparta la imagen. El escudo del equipo se intenta
// cargar con CORS; si la fuente no lo permite o falla, se dibuja el
// monograma propio (un canvas "contaminado" no se podría descargar).
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { badges, getActivity, getProfile } from "@/lib/activity";
import { nivelDe } from "@/lib/juegos";
import { getEstadoJuego } from "@/lib/puntos";
import { getSupabase, useSession } from "@/lib/supabase";
import { teamById } from "@/lib/teams";
import { monogram } from "@/lib/football";
import { site } from "@/lib/site";
import { usePremium } from "@/lib/premium";
import PremiumGate from "./PremiumGate";
import Compartir from "./Compartir";

type DatosTarjeta = {
  alias: string;
  equipoNombre: string;
  equipoDivision: string;
  escudo: string;
  puntos: number;
  insignias: string[];
  oro?: boolean;
};

const W = 1080;
const H = 1350;

function cargarEscudo(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!url) return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function redondeado(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ajustarFuente(ctx: CanvasRenderingContext2D, texto: string, maxAncho: number, base: number, peso = 700, familia = "Oswald, 'Arial Narrow', sans-serif") {
  let tam = base;
  ctx.font = `${peso} ${tam}px ${familia}`;
  while (ctx.measureText(texto).width > maxAncho && tam > 28) {
    tam -= 4;
    ctx.font = `${peso} ${tam}px ${familia}`;
  }
  return tam;
}

async function dibujar(canvas: HTMLCanvasElement, d: DatosTarjeta) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  // Fondo carbón con resplandores oro y rojo oscuro.
  // Variante Ciudadano de Oro: degradado dorado protagonista.
  if (d.oro) {
    const fondo = ctx.createLinearGradient(0, 0, W, H);
    fondo.addColorStop(0, "#2a2107");
    fondo.addColorStop(0.45, "#141005");
    fondo.addColorStop(1, "#3a2c08");
    ctx.fillStyle = fondo;
  } else {
    ctx.fillStyle = "#0b0b0d";
  }
  ctx.fillRect(0, 0, W, H);
  const oro = ctx.createRadialGradient(W / 2, 300, 60, W / 2, 300, 760);
  oro.addColorStop(0, d.oro ? "rgba(240,217,140,0.5)" : "rgba(212,175,55,0.28)");
  oro.addColorStop(1, "rgba(212,175,55,0)");
  ctx.fillStyle = oro;
  ctx.fillRect(0, 0, W, H);
  const rojo = ctx.createRadialGradient(W / 2, H, 80, W / 2, H, 820);
  rojo.addColorStop(0, "rgba(139,30,30,0.4)");
  rojo.addColorStop(1, "rgba(139,30,30,0)");
  ctx.fillStyle = rojo;
  ctx.fillRect(0, 0, W, H);
  // Marco oro doble.
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 6;
  redondeado(ctx, 36, 36, W - 72, H - 72, 44);
  ctx.stroke();
  ctx.strokeStyle = "rgba(212,175,55,0.35)";
  ctx.lineWidth = 2;
  redondeado(ctx, 58, 58, W - 116, H - 116, 34);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#f0d98c";
  ctx.font = "700 40px Oswald, 'Arial Narrow', sans-serif";
  ctx.fillText("LA REPÚBLICA DEL FÚTBOL", W / 2, 150);
  ctx.fillStyle = "#a8a29e";
  ctx.font = "600 30px Inter, system-ui, sans-serif";
  ctx.fillText(d.oro ? "◆  C I U D A D A N O   D E   O R O  ◆" : "C A R N É   D E   C I U D A D A N O", W / 2, 202);

  // Escudo o monograma en círculo.
  const cx = W / 2;
  const cy = 430;
  const r = 150;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = "#141417";
  ctx.fill();
  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 5;
  ctx.stroke();
  const escudo = await cargarEscudo(d.escudo);
  if (escudo) {
    const lado = r * 1.55;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 8, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(escudo, cx - lado / 2, cy - lado / 2, lado, lado);
    ctx.restore();
  } else {
    ctx.fillStyle = "#f0d98c";
    ctx.font = "800 118px Oswald, 'Arial Narrow', sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText(d.equipoNombre ? monogram(d.equipoNombre) : "RF", cx, cy + 6);
    ctx.textBaseline = "alphabetic";
  }

  // Alias y equipo.
  const alias = d.alias || "Ciudadano de la República";
  ajustarFuente(ctx, alias.toUpperCase(), W - 220, 84);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(alias.toUpperCase(), W / 2, 700);
  ctx.fillStyle = "#f0d98c";
  const equipoTexto = d.equipoNombre
    ? `${d.equipoNombre}${d.equipoDivision ? ` · ${d.equipoDivision} División` : ""}`
    : "Sin equipo declarado";
  ajustarFuente(ctx, equipoTexto, W - 240, 44, 600, "Inter, system-ui, sans-serif");
  ctx.fillText(equipoTexto, W / 2, 762);

  // Nivel y puntos.
  const nivel = nivelDe(d.puntos);
  ctx.fillStyle = "#141417";
  redondeado(ctx, 190, 812, W - 380, 128, 28);
  ctx.fill();
  ctx.strokeStyle = "rgba(212,175,55,0.55)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#f0d98c";
  ctx.font = "700 54px Oswald, 'Arial Narrow', sans-serif";
  ctx.fillText(nivel.toUpperCase(), W / 2, 872);
  ctx.fillStyle = "#d6d3d1";
  ctx.font = "600 34px Inter, system-ui, sans-serif";
  ctx.fillText(`${d.puntos.toLocaleString("es-ES")} puntos de ciudadano`, W / 2, 918);

  // Insignias conseguidas (máx. 4 en la tarjeta).
  ctx.fillStyle = "#a8a29e";
  ctx.font = "700 28px Inter, system-ui, sans-serif";
  ctx.fillText("INSIGNIAS", W / 2, 1006);
  ctx.fillStyle = "#f5f5f4";
  if (d.insignias.length === 0) {
    ctx.font = "400 34px Inter, system-ui, sans-serif";
    ctx.fillText("Aún sin insignias: a votar y jugar", W / 2, 1060);
  } else {
    ctx.font = "600 36px Inter, system-ui, sans-serif";
    d.insignias.slice(0, 3).forEach((nombre, i) => {
      ctx.fillText(`🏅 ${nombre}`, W / 2, 1058 + i * 52);
    });
    if (d.insignias.length > 3) {
      ctx.fillStyle = "#a8a29e";
      ctx.font = "400 30px Inter, system-ui, sans-serif";
      ctx.fillText(`y ${d.insignias.length - 3} más`, W / 2, 1058 + 3 * 52);
    }
  }

  // Frase y URL.
  ctx.fillStyle = "#f0d98c";
  ajustarFuente(ctx, "EL FÚTBOL PERTENECE A QUIENES LO SIENTEN", W - 200, 40);
  ctx.fillText("EL FÚTBOL PERTENECE A QUIENES LO SIENTEN", W / 2, H - 128);
  ctx.fillStyle = "#a8a29e";
  ctx.font = "400 30px Inter, system-ui, sans-serif";
  const url = site.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  ctx.fillText(url, W / 2, H - 78);
}

export default function TarjetaCiudadano() {
  const { user } = useSession();
  const { premium } = usePremium();
  const [dorada, setDorada] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [datos, setDatos] = useState<DatosTarjeta | null>(null);
  const [mensaje, setMensaje] = useState("");

  const cargar = useCallback(async () => {
    const perfil = getProfile();
    const actividad = getActivity();
    const equipo = perfil.equipo ? teamById(perfil.equipo) : undefined;
    let alias = perfil.alias;
    let equipoNombre = equipo?.name ?? "";
    let equipoDivision = equipo?.division ?? "";
    let escudo = equipo?.badge ?? "";
    let puntos = getEstadoJuego().puntos;
    // Con cuenta, alias/equipo/puntos reales de Supabase si están.
    if (user) {
      const supabase = getSupabase();
      if (supabase) {
        const [{ data: perfilDb }, { data: puntosDb }] = await Promise.all([
          supabase.from("profiles").select("alias, equipo_favorito").eq("id", user.id).maybeSingle(),
          supabase.from("puntos").select("puntos").eq("user_id", user.id).maybeSingle(),
        ]);
        if (perfilDb?.alias) alias = perfilDb.alias;
        const equipoDb = perfilDb?.equipo_favorito ? teamById(perfilDb.equipo_favorito) : undefined;
        if (equipoDb) {
          equipoNombre = equipoDb.name;
          equipoDivision = equipoDb.division;
          escudo = equipoDb.badge;
        }
        if (typeof puntosDb?.puntos === "number") puntos = Math.max(puntos, puntosDb.puntos);
      }
    }
    setDatos({
      alias,
      equipoNombre,
      equipoDivision,
      escudo,
      puntos,
      insignias: badges(perfil, actividad, premium).filter((b) => b.earned).map((b) => b.name),
      oro: premium && dorada,
    });
  }, [user, premium, dorada]);

  useEffect(() => {
    void cargar();
    const alCambiar = () => void cargar();
    window.addEventListener("lrf:actividad", alCambiar);
    window.addEventListener("lrf:juego", alCambiar);
    return () => {
      window.removeEventListener("lrf:actividad", alCambiar);
      window.removeEventListener("lrf:juego", alCambiar);
    };
  }, [cargar]);

  useEffect(() => {
    if (datos && canvasRef.current) void dibujar(canvasRef.current, datos);
  }, [datos]);

  function blob(): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (!canvasRef.current) return resolve(null);
      try {
        canvasRef.current.toBlob((b) => resolve(b), "image/png");
      } catch {
        resolve(null);
      }
    });
  }

  async function descargar() {
    const b = await blob();
    if (!b) {
      setMensaje("No se pudo generar la imagen en este navegador.");
      return;
    }
    const url = URL.createObjectURL(b);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tarjeta-ciudadano-republica-del-futbol.png";
    a.click();
    URL.revokeObjectURL(url);
    setMensaje("Tarjeta descargada en PNG (1080×1350).");
  }

  async function compartir() {
    const texto = `Soy ${datos?.oro ? "Ciudadano de Oro" : "ciudadano"} de La República del Fútbol${datos?.equipoNombre ? ` y defiendo al ${datos.equipoNombre}` : ""}. EL FÚTBOL PERTENECE A QUIENES LO SIENTEN · ${site.url}`;
    const b = await blob();
    const archivo = b ? new File([b], "tarjeta-ciudadano-republica-del-futbol.png", { type: "image/png" }) : null;
    if (archivo && navigator.canShare?.({ files: [archivo] })) {
      try {
        await navigator.share({ files: [archivo], text: texto, title: "Mi tarjeta de ciudadano" });
        setMensaje("Tarjeta compartida.");
        return;
      } catch {
        // Cancelado por la persona: no forzamos nada.
        return;
      }
    }
    // Reserva: descargar la imagen y copiar el texto para pegarlo donde sea.
    await descargar();
    try {
      await navigator.clipboard.writeText(texto);
      setMensaje("Imagen descargada y texto copiado: pégalo en WhatsApp o Instagram junto a la tarjeta.");
    } catch {
      setMensaje("Imagen descargada. Compártela desde tu galería con el texto que quieras.");
    }
  }

  return (
    <article className="card p-6" aria-labelledby="tarjeta-titulo">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f0d98c]">Para compartir</p>
      <h2 id="tarjeta-titulo" className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold uppercase">
        Tu tarjeta de ciudadano
      </h2>
      <p className="mt-2 leading-relaxed text-stone-300">
        Una imagen con tu alias, tu equipo, tu nivel y tus insignias, lista para WhatsApp e Instagram.
        Se genera en tu dispositivo: nada se sube a ningún servidor.
      </p>
      <div className="mt-5 flex justify-center">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          role="img"
          aria-label={`Vista previa de tu tarjeta de ciudadano${datos?.alias ? ` de ${datos.alias}` : ""}${datos?.equipoNombre ? `, afición del ${datos.equipoNombre}` : ""}, nivel ${datos ? nivelDe(datos.puntos) : "Ciudadano"}, ${datos?.puntos ?? 0} puntos`}
          className="h-auto w-full max-w-xs rounded-2xl border border-[#2a2a30]"
        />
      </div>
      {datos && !datos.alias && (
        <p className="mt-4 text-sm text-stone-400">
          Consejo: completa tu alias y tu equipo favorito en{" "}
          <Link href="/mi-republica" className="font-semibold text-[#f0d98c]">Mi República</Link>{" "}
          y la tarjeta saldrá con tus datos.
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={descargar} className="btn-gold min-h-12 rounded-full px-6">
          Descargar imagen
        </button>
        <button
          type="button"
          onClick={compartir}
          className="min-h-12 rounded-full border border-[#d4af37] px-6 font-semibold text-[#f0d98c] transition hover:bg-[#d4af37]/10"
        >
          Compartir
        </button>
      </div>
      <Compartir
        className="mt-4"
        etiqueta="Compartir enlace"
        texto={`Soy ${datos?.oro ? "Ciudadano de Oro" : "ciudadano"} de La República del Fútbol${datos?.equipoNombre ? ` y defiendo al ${datos.equipoNombre}` : ""}. Hazte tu tarjeta:`}
      />
      {premium ? (
        <div className="mt-5 flex flex-wrap items-center gap-3" role="group" aria-label="Estilo de tarjeta">
          <span className="text-sm font-semibold text-[#f0d98c]">◆ Tu tarjeta exclusiva:</span>
          <button type="button" aria-pressed={dorada} onClick={() => setDorada(true)}
            className={`min-h-11 rounded-full border px-5 font-semibold ${dorada ? "border-[#d4af37] bg-[#d4af37] text-black" : "border-[#2a2a30] text-stone-200"}`}>
            Dorada Oro
          </button>
          <button type="button" aria-pressed={!dorada} onClick={() => setDorada(false)}
            className={`min-h-11 rounded-full border px-5 font-semibold ${!dorada ? "border-[#d4af37] bg-[#d4af37] text-black" : "border-[#2a2a30] text-stone-200"}`}>
            Clásica
          </button>
        </div>
      ) : (
        <div className="mt-5">
          <PremiumGate
            compacto
            titulo="Tarjeta dorada exclusiva"
            descripcion="La versión Ciudadano de Oro de tu carné, con degradado dorado e insignias exclusivas, para compartir donde quieras."
          />
        </div>
      )}
      {mensaje && <p className="mt-3 text-sm text-green-400" role="status">{mensaje}</p>}
    </article>
  );
}
