// Cliente mínimo de Upstash Redis (REST) compartido por votos y lecturas.
// Si existen UPSTASH_REDIS_REST_URL/TOKEN o KV_REST_API_URL/TOKEN en el
// entorno del servidor, los datos se guardan en Redis (compartidos entre
// visitantes y permanentes). En Vercel esas variables se inyectan al
// conectar la base de datos Redis gratuita (Upstash) al proyecto.
// Sin variables, cada almacén cae a memoria del servidor (no permanente).

const redisUrl = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

export const sharedStore = Boolean(redisUrl && redisToken);

export async function redis(commands: string[][]): Promise<unknown[]> {
  const res = await fetch(`${redisUrl}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${redisToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis HTTP ${res.status}`);
  const data = (await res.json()) as { result?: unknown; error?: string }[];
  return data.map((d) => {
    if (d.error) throw new Error(d.error);
    return d.result;
  });
}
