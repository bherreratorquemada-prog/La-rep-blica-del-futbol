import type { Poll } from "./polls";

// Almacén de votos.
// - Si existen UPSTASH_REDIS_REST_URL/TOKEN o KV_REST_API_URL/TOKEN en el
//   entorno del servidor, los votos se guardan en Upstash Redis (compartido
//   entre visitantes y permanente). En Vercel: Storage → crear base de datos
//   Redis gratuita (Upstash) y conectarla al proyecto; las variables se
//   inyectan solas.
// - Si no, se usa memoria del servidor: los votos cuentan mientras la
//   instancia vive, pero NO son persistencia compartida permanente y el
//   cliente lo indica con honestidad (shared=false).

export type Tally = Record<string, number>;

const redisUrl = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
export const sharedStore = Boolean(redisUrl && redisToken);

const memory = new Map<string, Tally>();

function key(pollId: string) {
  return `lrf:votos:${pollId}`;
}

async function redis(commands: string[][]): Promise<unknown[]> {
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

function emptyTally(poll: Poll): Tally {
  return Object.fromEntries(poll.options.map((o) => [o.id, 0]));
}

export async function getTally(poll: Poll): Promise<Tally> {
  const tally = emptyTally(poll);
  if (sharedStore) {
    const [flat] = await redis([["HGETALL", key(poll.id)]]);
    if (Array.isArray(flat)) {
      for (let i = 0; i + 1 < flat.length; i += 2) {
        const field = String(flat[i]);
        if (field in tally) tally[field] = Number(flat[i + 1]) || 0;
      }
    }
    return tally;
  }
  const stored = memory.get(poll.id);
  if (stored) for (const id of Object.keys(tally)) tally[id] = stored[id] ?? 0;
  return tally;
}

export async function addVote(poll: Poll, optionId: string): Promise<Tally> {
  if (sharedStore) {
    await redis([["HINCRBY", key(poll.id), optionId, "1"]]);
    return getTally(poll);
  }
  const stored = memory.get(poll.id) ?? emptyTally(poll);
  stored[optionId] = (stored[optionId] ?? 0) + 1;
  memory.set(poll.id, stored);
  return { ...stored };
}
