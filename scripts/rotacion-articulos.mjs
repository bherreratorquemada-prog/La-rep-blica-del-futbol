#!/usr/bin/env node
// Rotación editorial diaria de La República del Fútbol (máximo 8 artículos).
//
// Uso (cron diario, p. ej. 07:00 Europe/Madrid):
//   node scripts/rotacion-articulos.mjs --file nuevos.json
// Uso (cron +4 h, p. ej. 11:00): archiva expirados y verifica que hay 8.
//   node scripts/rotacion-articulos.mjs --limpieza
// Simulación sin escribir nada:
//   node scripts/rotacion-articulos.mjs --file nuevos.json --dry-run
//
// nuevos.json: array de 8 artículos originales con slug único (incluye la
// fecha en el slug para que las lecturas partan de cero), titulo,
// descripcion, categoria, tags, seccion_href, seccion_label, intro y
// secciones [{heading, paragraphs[]}]. Sin resultados ni datos inventados.
//
// Regla de Blanca: cada 24 h cambian todos. Solo si un artículo destaca
// claramente como el más leído (>=10 lecturas del ciclo, >=5 más que el
// segundo y >=50 % más) se queda 4 h más: entran 7 nuevos y el octavo
// queda programado para esa hora. Si hay empate o no destaca, entran los 8.
//
// Entorno requerido (nunca en el repo ni en el cliente):
//   SUPABASE_URL (o NEXT_PUBLIC_SUPABASE_URL)
//   SUPABASE_SERVICE_ROLE_KEY  (solo en el entorno seguro del cron)
//   SITE_URL (opcional, para leer lecturas reales de /api/articulos/vistas)
import { readFile } from "node:fs/promises";

const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const SITE_URL = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://la-rep-blica-del-futbol.vercel.app").replace(/\/$/, "");
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const limpieza = args.includes("--limpieza");
const fileIdx = args.indexOf("--file");
const file = fileIdx >= 0 ? args[fileIdx + 1] : null;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("Faltan SUPABASE_URL y/o SUPABASE_SERVICE_ROLE_KEY en el entorno del cron. No se ha hecho nada.");
  process.exit(2);
}

async function rest(path, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}

const ahora = new Date();
const iso = (d) => d.toISOString();
const masHoras = (h) => new Date(ahora.getTime() + h * 3600_000);

async function vigentes() {
  const q = new URLSearchParams({
    select: "id,slug,estado,publicado_en,expira_en,vistas_al_publicar",
    estado: "in.(publicado,programado)",
    publicado_en: `lte.${iso(ahora)}`,
    expira_en: `gt.${iso(ahora)}`,
    order: "publicado_en.desc",
    limit: "20",
  });
  return rest(`articulos?${q}`);
}

async function lecturas() {
  try {
    const res = await fetch(`${SITE_URL}/api/articulos/vistas`);
    if (!res.ok) return {};
    const data = await res.json();
    return data.views || {};
  } catch {
    return {};
  }
}

// Misma regla que lib/viewsStore.ts destacadoSlug().
function destacado(counts) {
  const ordenados = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  if (!ordenados.length) return null;
  const [slug, top] = ordenados[0];
  const segundo = ordenados[1]?.[1] ?? 0;
  if (top < 10 || top - segundo < 5 || top < segundo * 1.5) return null;
  return slug;
}

function validar(nuevos) {
  if (!Array.isArray(nuevos) || nuevos.length !== 8) throw new Error("El archivo debe contener exactamente 8 artículos.");
  const slugs = new Set();
  for (const a of nuevos) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug || "")) throw new Error(`Slug no válido: ${a.slug}`);
    if (slugs.has(a.slug)) throw new Error(`Slug repetido: ${a.slug}`);
    slugs.add(a.slug);
    for (const campo of ["titulo", "descripcion", "categoria", "intro"]) {
      if (!a[campo] || String(a[campo]).trim().length < 10) throw new Error(`Falta ${campo} en ${a.slug}`);
    }
    if (!Array.isArray(a.secciones) || !a.secciones.length) throw new Error(`Sin secciones: ${a.slug}`);
  }
}

async function archivar(ids) {
  if (!ids.length || dryRun) return;
  await rest(`articulos?id=in.(${ids.join(",")})`, {
    method: "PATCH",
    body: JSON.stringify({ estado: "archivado" }),
  });
}

if (limpieza) {
  const expirados = await rest(
    `articulos?select=id,slug&estado=in.(publicado,programado)&expira_en=lte.${iso(ahora)}`
  );
  await archivar(expirados.map((a) => a.id));
  const quedan = await vigentes();
  console.log(JSON.stringify({ limpieza: true, archivados: expirados.map((a) => a.slug), vigentes: quedan.length, slugs: quedan.map((a) => a.slug), dryRun }));
  if (quedan.length !== 8) console.error(`Aviso: quedan ${quedan.length} artículos vigentes, no 8. Revisar rotación.`);
  process.exit(0);
}

if (!file) {
  console.error("Falta --file nuevos.json (o --limpieza).");
  process.exit(2);
}
const nuevos = JSON.parse(await readFile(file, "utf8"));
validar(nuevos);

const actuales = await vigentes();
const views = await lecturas();
// Lecturas del ciclo: al destacado prorrogado se le descuentan las previas.
const delCiclo = {};
for (const a of actuales) delCiclo[a.slug] = Math.max(0, (views[a.slug] || 0) - (a.vistas_al_publicar || 0));
const slugDestacado = actuales.length ? destacado(delCiclo) : null;
const filaDestacada = actuales.find((a) => a.slug === slugDestacado) || null;

const aPublicar = filaDestacada ? nuevos.slice(0, 7) : nuevos;
const programado = filaDestacada ? nuevos[7] : null;
const filas = aPublicar.map((a) => ({
  ...a,
  estado: "publicado",
  publicado_en: iso(ahora),
  expira_en: iso(masHoras(24)),
  vistas_al_publicar: 0,
}));
if (programado) {
  filas.push({
    ...programado,
    estado: "programado",
    publicado_en: iso(masHoras(4)),
    expira_en: iso(masHoras(28)),
    vistas_al_publicar: 0,
  });
}

console.log(JSON.stringify({
  dryRun,
  actuales: actuales.map((a) => a.slug),
  lecturasDelCiclo: delCiclo,
  destacado: slugDestacado,
  entranAhora: aPublicar.map((a) => a.slug),
  programadoEn4h: programado?.slug ?? null,
}, null, 2));
if (dryRun) process.exit(0);

// Primero insertar los nuevos; solo después archivar los viejos, para no
// dejar la web sin artículos si algo falla a mitad.
await rest("articulos", { method: "POST", body: JSON.stringify(filas) });
if (filaDestacada) {
  await rest(`articulos?id=eq.${filaDestacada.id}`, {
    method: "PATCH",
    body: JSON.stringify({
      expira_en: iso(masHoras(4)),
      vistas_al_publicar: views[filaDestacada.slug] || 0,
    }),
  });
}
await archivar(actuales.filter((a) => a.id !== filaDestacada?.id).map((a) => a.id));
const quedan = await vigentes();
console.log(`Rotación hecha. Vigentes ahora: ${quedan.length} (máximo 8).`);
if (quedan.length > 8) throw new Error(`Hay ${quedan.length} vigentes: supera el máximo de 8.`);
